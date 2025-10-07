import asyncio
from database import db
from datetime import datetime, timedelta

async def check_debit_card_alerts():
    from database import db
    from datetime import datetime, timedelta
    debit_cards_collection = db.debit_cards
    alert_settings_collection = db.debit_card_alert_settings
    alert_history_collection = db.debit_card_alert_history

    print("Checking debit card alerts...")

    async for card in debit_cards_collection.find():
        user_id = card["user_id"]
        balance = card["balance"]
        print(f"Card for user {user_id}: balance {balance}")

        settings = await alert_settings_collection.find_one({"user_id": user_id})
        if not settings:
            print(f"No settings for user {user_id}")
            continue

        threshold = settings["threshold"]
        print(f"Threshold: {threshold}")

        if balance < threshold:
            # Check if alert already sent recently (e.g., last 24h)
            recent_alert = await alert_history_collection.find_one({
                "user_id": user_id,
                "alert_type": "low_balance",
                "triggered_at": {"$gte": datetime.utcnow() - timedelta(hours=24)}
            })
            if not recent_alert:
                # Trigger alert
                alert = {
                    "user_id": user_id,
                    "alert_type": "low_balance",
                    "message": f"Debit card balance is below threshold: {balance}",
                    "triggered_at": datetime.utcnow(),
                    "status": "sent"
                }
                await alert_history_collection.insert_one(alert)
                print(f"Alert triggered: {alert['message']}")

        if settings.get("auto_refill_enabled") and balance < threshold:
            refill_amount = settings.get("auto_refill_amount", 0)
            if refill_amount > 0:
                # Trigger refill
                new_balance = balance + refill_amount
                await debit_cards_collection.update_one({"_id": card["_id"]}, {"$set": {"balance": new_balance}})
                alert = {
                    "user_id": user_id,
                    "alert_type": "auto_refill",
                    "message": f"Auto-refilled {refill_amount}. New balance: {new_balance}",
                    "triggered_at": datetime.utcnow(),
                    "status": "sent"
                }
                await alert_history_collection.insert_one(alert)
                print(f"Auto-refill triggered: {alert['message']}")

if __name__ == "__main__":
    asyncio.run(check_debit_card_alerts())