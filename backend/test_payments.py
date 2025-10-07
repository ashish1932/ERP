#!/usr/bin/env python3
"""
Test script for payment gateway integration
"""
import asyncio
import os
from dotenv import load_dotenv
from database import db

load_dotenv()

async def test_payment_endpoints():
    """Test payment-related database operations"""
    print("Testing payment gateway integration...")

    # Test collections exist
    collections = await db.list_collection_names()
    required_collections = ['debit_cards', 'debit_card_alert_settings', 'debit_card_alert_history', 'payment_history']

    for collection in required_collections:
        if collection in collections:
            print(f"[OK] Collection '{collection}' exists")
        else:
            print(f"[ERROR] Collection '{collection}' missing")

    # Test sample data
    debit_cards = await db.debit_cards.count_documents({})
    payment_history = await db.payment_history.count_documents({})

    print(f"Data count - Debit cards: {debit_cards}")
    print(f"Data count - Payment records: {payment_history}")

    # Test environment variables
    stripe_secret = os.getenv("STRIPE_SECRET_KEY")
    stripe_webhook = os.getenv("STRIPE_WEBHOOK_SECRET")

    if stripe_secret and stripe_secret != "sk_test_your_stripe_secret_key_here":
        print("[OK] Stripe secret key configured")
    else:
        print("[WARNING] Stripe secret key not configured (using placeholder)")

    if stripe_webhook and stripe_webhook != "whsec_your_webhook_secret_here":
        print("[OK] Stripe webhook secret configured")
    else:
        print("[WARNING] Stripe webhook secret not configured (using placeholder)")

    print("\nPayment gateway integration test completed!")
    print("\nNext steps for production:")
    print("1. Set up Stripe account and get API keys")
    print("2. Configure webhook endpoint in Stripe dashboard")
    print("3. Update environment variables with real keys")
    print("4. Test with Stripe test cards (4242 4242 4242 4242)")

if __name__ == "__main__":
    asyncio.run(test_payment_endpoints())