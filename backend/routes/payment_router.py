from fastapi import APIRouter, HTTPException, Request, Depends
from bson import ObjectId
from database import db
from models.payment_history import PaymentHistory
from datetime import datetime
import stripe
import os
from dotenv import load_dotenv

load_dotenv()

# Initialize Stripe with secret key
stripe.api_key = os.getenv("STRIPE_SECRET_KEY")
STRIPE_WEBHOOK_SECRET = os.getenv("STRIPE_WEBHOOK_SECRET")

router = APIRouter()
payment_history_collection = db.payment_history
debit_cards_collection = db.debit_cards
alert_history_collection = db.debit_card_alert_history

@router.post("/create-payment-intent")
async def create_payment_intent(request: dict):
    """
    Create a Stripe PaymentIntent for the specified amount
    """
    try:
        amount = request.get("amount")  # Amount in cents
        currency = request.get("currency", "usd")
        user_id = request.get("user_id", "default")
        description = request.get("description", "Payment")

        if not amount or amount <= 0:
            raise HTTPException(status_code=400, detail="Invalid amount")

        # Create PaymentIntent
        intent = stripe.PaymentIntent.create(
            amount=amount,
            currency=currency,
            description=description,
            metadata={
                "user_id": user_id,
                "description": description
            },
            automatic_payment_methods={
                "enabled": True,
            },
        )

        # Store initial payment record
        payment_record = PaymentHistory(
            user_id=user_id,
            amount=amount / 100,  # Convert cents to dollars
            currency=currency,
            status="pending",
            stripe_payment_intent_id=intent.id,
            metadata={"description": description},
            created_at=datetime.utcnow()
        )

        payment_dict = payment_record.dict(exclude_unset=True)
        result = await payment_history_collection.insert_one(payment_dict)
        payment_record.id = str(result.inserted_id)

        return {
            "client_secret": intent.client_secret,
            "payment_intent_id": intent.id,
            "payment_record_id": payment_record.id
        }

    except stripe.error.StripeError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/webhook")
async def stripe_webhook(request: Request):
    """
    Handle Stripe webhooks for payment confirmations
    """
    payload = await request.body()
    sig_header = request.headers.get('stripe-signature')

    try:
        # Verify webhook signature
        event = stripe.Webhook.construct_event(
            payload, sig_header, STRIPE_WEBHOOK_SECRET
        )

    except ValueError as e:
        # Invalid payload
        raise HTTPException(status_code=400, detail="Invalid payload")
    except stripe.error.SignatureVerificationError as e:
        # Invalid signature
        raise HTTPException(status_code=400, detail="Invalid signature")

    # Handle the event
    try:
        if event['type'] == 'payment_intent.succeeded':
            payment_intent = event['data']['object']
            await handle_payment_success(payment_intent)
            print(f"Payment succeeded: {payment_intent['id']}")

        elif event['type'] == 'payment_intent.payment_failed':
            payment_intent = event['data']['object']
            await handle_payment_failure(payment_intent)
            print(f"Payment failed: {payment_intent['id']}")

        elif event['type'] == 'payment_intent.canceled':
            payment_intent = event['data']['object']
            await handle_payment_canceled(payment_intent)
            print(f"Payment canceled: {payment_intent['id']}")

        else:
            print(f"Unhandled event type: {event['type']}")

        return {"status": "success"}

    except Exception as e:
        print(f"Error handling webhook event {event['type']}: {str(e)}")
        raise HTTPException(status_code=500, detail="Webhook processing failed")

async def handle_payment_success(payment_intent):
    """
    Handle successful payment
    """
    payment_intent_id = payment_intent['id']
    amount = payment_intent['amount_received'] / 100  # Convert from cents
    currency = payment_intent['currency']
    user_id = payment_intent['metadata'].get('user_id', 'default')

    # Update payment record
    await payment_history_collection.update_one(
        {"stripe_payment_intent_id": payment_intent_id},
        {
            "$set": {
                "status": "succeeded",
                "transaction_id": payment_intent['latest_charge'],
                "payment_method": payment_intent.get('payment_method_types', ['card'])[0],
                "updated_at": datetime.utcnow()
            }
        }
    )

    # Update debit card balance if this was a top-up
    if user_id:
        debit_cards_collection = db.debit_cards
        await debit_cards_collection.update_one(
            {"user_id": user_id},
            {"$inc": {"balance": amount}}
        )

        # Log in alert history
        alert_history_collection = db.debit_card_alert_history
        alert = {
            "user_id": user_id,
            "alert_type": "payment_topup",
            "message": f"Payment received: +${amount} added to balance",
            "triggered_at": datetime.utcnow(),
            "status": "sent"
        }
        await alert_history_collection.insert_one(alert)

async def handle_payment_failure(payment_intent):
    """
    Handle failed payment
    """
    payment_intent_id = payment_intent['id']

    # Update payment record status
    await payment_history_collection.update_one(
        {"stripe_payment_intent_id": payment_intent_id},
        {
            "$set": {
                "status": "failed",
                "updated_at": datetime.utcnow()
            }
        }
    )

async def handle_payment_canceled(payment_intent):
    """
    Handle canceled payment
    """
    payment_intent_id = payment_intent['id']

    # Update payment record status
    await payment_history_collection.update_one(
        {"stripe_payment_intent_id": payment_intent_id},
        {
            "$set": {
                "status": "canceled",
                "updated_at": datetime.utcnow()
            }
        }
    )

@router.get("/payment-history/{user_id}")
async def get_payment_history(user_id: str):
    """
    Get payment history for a user
    """
    items = []
    async for item in payment_history_collection.find({"user_id": user_id}).sort("created_at", -1):
        item["id"] = str(item["_id"])
        del item["_id"]
        items.append(item)
    return items

@router.get("/payment-history")
async def get_all_payment_history():
    """
    Get all payment history (admin only)
    """
    items = []
    async for item in payment_history_collection.find().sort("created_at", -1):
        item["id"] = str(item["_id"])
        del item["_id"]
        items.append(item)
    return items