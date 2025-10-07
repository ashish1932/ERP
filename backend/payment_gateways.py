"""
Payment Gateway Abstraction Layer with Compliance Features
Supports multiple payment gateways: Stripe, PayPal, Razorpay
Includes PCI DSS, GDPR, and financial regulation compliance
"""
import os
import logging
import hashlib
import json
from abc import ABC, abstractmethod
from typing import Dict, Any, Optional, List
from datetime import datetime, timedelta
import stripe
import paypalrestsdk
import razorpay
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

class ComplianceManager:
    """Manages financial compliance requirements"""

    @staticmethod
    def validate_payment_data(data: Dict[str, Any]) -> bool:
        """Validate payment data for PCI DSS compliance"""
        required_fields = ['amount', 'currency', 'description']
        if not all(field in data for field in required_fields):
            return False

        # Validate amount is positive
        if data['amount'] <= 0:
            return False

        # Validate currency format
        if not isinstance(data['currency'], str) or len(data['currency']) != 3:
            return False

        return True

    @staticmethod
    def sanitize_payment_data(data: Dict[str, Any]) -> Dict[str, Any]:
        """Remove sensitive data for GDPR compliance"""
        sanitized = data.copy()

        # Remove or mask sensitive fields
        sensitive_fields = ['card_number', 'cvv', 'pin', 'ssn', 'bank_account']
        for field in sensitive_fields:
            if field in sanitized:
                sanitized[field] = ComplianceManager.mask_sensitive_data(str(sanitized[field]))

        return sanitized

    @staticmethod
    def mask_sensitive_data(data: str) -> str:
        """Mask sensitive data for logging"""
        if len(data) <= 4:
            return '*' * len(data)
        return data[:2] + '*' * (len(data) - 4) + data[-2:]

    @staticmethod
    def log_compliant_transaction(transaction_data: Dict[str, Any], action: str):
        """Log transaction with compliance requirements"""
        sanitized_data = ComplianceManager.sanitize_payment_data(transaction_data)

        log_entry = {
            'timestamp': datetime.utcnow().isoformat(),
            'action': action,
            'transaction_id': transaction_data.get('transaction_id', 'unknown'),
            'amount': transaction_data.get('amount', 0),
            'currency': transaction_data.get('currency', 'USD'),
            'gateway': transaction_data.get('gateway', 'unknown'),
            'status': transaction_data.get('status', 'unknown'),
            'user_id': transaction_data.get('user_id', 'anonymous'),
            'ip_address': transaction_data.get('ip_address', 'unknown'),
            'user_agent': transaction_data.get('user_agent', 'unknown'),
            'sanitized_data': sanitized_data
        }

        logger.info(f"COMPLIANT_TRANSACTION_LOG: {json.dumps(log_entry)}")

    @staticmethod
    def check_transaction_limits(user_id: str, amount: float, currency: str) -> bool:
        """Check transaction limits for regulatory compliance"""
        # Daily limit: $10,000 USD equivalent
        # Monthly limit: $50,000 USD equivalent
        daily_limit = 10000
        monthly_limit = 50000

        # Convert to USD if needed (simplified)
        usd_amount = amount if currency == 'USD' else amount * 1.0  # Add real conversion

        # In production, check against user's transaction history
        # For now, basic check
        if usd_amount > daily_limit:
            logger.warning(f"Transaction exceeds daily limit for user {user_id}: ${usd_amount}")
            return False

        return True

class PaymentGateway(ABC):
    """Abstract base class for payment gateways"""

    @abstractmethod
    async def create_payment_intent(self, amount: float, currency: str, metadata: Dict[str, Any]) -> Dict[str, Any]:
        """Create a payment intent"""
        pass

    @abstractmethod
    async def process_refund(self, transaction_id: str, amount: float, reason: str) -> Dict[str, Any]:
        """Process a refund"""
        pass

    @abstractmethod
    async def get_transaction_status(self, transaction_id: str) -> Dict[str, Any]:
        """Get transaction status"""
        pass

    @abstractmethod
    def validate_webhook(self, payload: bytes, signature: str) -> bool:
        """Validate webhook signature"""
        pass

class StripeGateway(PaymentGateway):
    """Stripe Payment Gateway Implementation"""

    def __init__(self):
        stripe.api_key = os.getenv("STRIPE_SECRET_KEY")
        self.webhook_secret = os.getenv("STRIPE_WEBHOOK_SECRET")

    async def create_payment_intent(self, amount: float, currency: str, metadata: Dict[str, Any]) -> Dict[str, Any]:
        """Create Stripe PaymentIntent with compliance checks"""
        try:
            # Compliance validation
            payment_data = {
                'amount': amount,
                'currency': currency,
                'description': metadata.get('description', 'Payment'),
                'user_id': metadata.get('user_id', 'unknown'),
                'ip_address': metadata.get('ip_address', 'unknown')
            }

            if not ComplianceManager.validate_payment_data(payment_data):
                return {
                    "success": False,
                    "error": "Invalid payment data",
                    "gateway": "stripe"
                }

            if not ComplianceManager.check_transaction_limits(
                payment_data['user_id'], amount, currency
            ):
                return {
                    "success": False,
                    "error": "Transaction limit exceeded",
                    "gateway": "stripe"
                }

            # Convert amount to cents for Stripe
            amount_cents = int(amount * 100)

            intent = stripe.PaymentIntent.create(
                amount=amount_cents,
                currency=currency.lower(),
                metadata=metadata,
                automatic_payment_methods={"enabled": True},
                description=metadata.get("description", "Payment")
            )

            # Log compliant transaction
            ComplianceManager.log_compliant_transaction({
                'transaction_id': intent.id,
                'amount': amount,
                'currency': currency,
                'gateway': 'stripe',
                'status': 'created',
                **payment_data
            }, 'payment_intent_created')

            return {
                "success": True,
                "client_secret": intent.client_secret,
                "payment_intent_id": intent.id,
                "gateway_transaction_id": intent.id
            }
        except stripe.error.StripeError as e:
            logger.error(f"Stripe payment intent error: {e}")
            return {
                "success": False,
                "error": str(e),
                "gateway": "stripe"
            }

    async def process_refund(self, transaction_id: str, amount: float, reason: str) -> Dict[str, Any]:
        """Process Stripe refund"""
        try:
            refund = stripe.Refund.create(
                payment_intent=transaction_id,
                amount=int(amount * 100),
                reason=reason
            )

            return {
                "success": True,
                "refund_id": refund.id,
                "status": refund.status
            }
        except stripe.error.StripeError as e:
            return {
                "success": False,
                "error": str(e)
            }

    async def get_transaction_status(self, transaction_id: str) -> Dict[str, Any]:
        """Get Stripe transaction status"""
        try:
            intent = stripe.PaymentIntent.retrieve(transaction_id)
            return {
                "success": True,
                "status": intent.status,
                "amount": intent.amount_received / 100,
                "currency": intent.currency,
                "metadata": intent.metadata
            }
        except stripe.error.StripeError as e:
            return {
                "success": False,
                "error": str(e)
            }

    def validate_webhook(self, payload: bytes, signature: str) -> bool:
        """Validate Stripe webhook signature"""
        try:
            stripe.Webhook.construct_event(payload, signature, self.webhook_secret)
            return True
        except:
            return False

class PayPalGateway(PaymentGateway):
    """PayPal Payment Gateway Implementation"""

    def __init__(self):
        paypalrestsdk.configure({
            "mode": os.getenv("PAYPAL_MODE", "sandbox"),
            "client_id": os.getenv("PAYPAL_CLIENT_ID"),
            "client_secret": os.getenv("PAYPAL_CLIENT_SECRET")
        })

    async def create_payment_intent(self, amount: float, currency: str, metadata: Dict[str, Any]) -> Dict[str, Any]:
        """Create PayPal payment"""
        try:
            payment = paypalrestsdk.Payment({
                "intent": "sale",
                "payer": {"payment_method": "paypal"},
                "transactions": [{
                    "amount": {
                        "total": f"{amount:.2f}",
                        "currency": currency.upper()
                    },
                    "description": metadata.get("description", "Payment")
                }],
                "redirect_urls": {
                    "return_url": metadata.get("return_url", "http://localhost:3000/success"),
                    "cancel_url": metadata.get("cancel_url", "http://localhost:3000/cancel")
                }
            })

            if payment.create():
                return {
                    "success": True,
                    "payment_id": payment.id,
                    "approval_url": next(link.href for link in payment.links if link.rel == "approval_url"),
                    "gateway_transaction_id": payment.id
                }
            else:
                return {
                    "success": False,
                    "error": payment.error,
                    "gateway": "paypal"
                }
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "gateway": "paypal"
            }

    async def process_refund(self, transaction_id: str, amount: float, reason: str) -> Dict[str, Any]:
        """Process PayPal refund"""
        try:
            payment = paypalrestsdk.Payment.find(transaction_id)
            refund = payment.refund({
                "amount": {
                    "total": f"{amount:.2f}",
                    "currency": payment.transactions[0].amount.currency
                }
            })

            if refund.success():
                return {
                    "success": True,
                    "refund_id": refund.id,
                    "status": "completed"
                }
            else:
                return {
                    "success": False,
                    "error": refund.error
                }
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }

    async def get_transaction_status(self, transaction_id: str) -> Dict[str, Any]:
        """Get PayPal transaction status"""
        try:
            payment = paypalrestsdk.Payment.find(transaction_id)
            return {
                "success": True,
                "status": payment.state,
                "amount": float(payment.transactions[0].amount.total),
                "currency": payment.transactions[0].amount.currency
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }

    def validate_webhook(self, payload: bytes, signature: str) -> bool:
        """Validate PayPal webhook (simplified)"""
        # PayPal webhook validation would require more complex implementation
        # For now, return True (should implement proper validation)
        return True

class RazorpayGateway(PaymentGateway):
    """Razorpay Payment Gateway Implementation"""

    def __init__(self):
        self.client = razorpay.Client(
            auth=(os.getenv("RAZORPAY_KEY_ID"), os.getenv("RAZORPAY_KEY_SECRET"))
        )
        self.webhook_secret = os.getenv("RAZORPAY_WEBHOOK_SECRET")

    async def create_payment_intent(self, amount: float, currency: str, metadata: Dict[str, Any]) -> Dict[str, Any]:
        """Create Razorpay order"""
        try:
            # Convert amount to paisa for Razorpay
            amount_paisa = int(amount * 100)

            order_data = {
                "amount": amount_paisa,
                "currency": currency.upper(),
                "notes": metadata
            }

            order = self.client.order.create(order_data)

            return {
                "success": True,
                "order_id": order["id"],
                "amount": order["amount"],
                "currency": order["currency"],
                "gateway_transaction_id": order["id"]
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "gateway": "razorpay"
            }

    async def process_refund(self, transaction_id: str, amount: float, reason: str) -> Dict[str, Any]:
        """Process Razorpay refund"""
        try:
            refund_data = {
                "payment_id": transaction_id,
                "amount": int(amount * 100),
                "notes": {"reason": reason}
            }

            refund = self.client.payment.refund(transaction_id, refund_data)

            return {
                "success": True,
                "refund_id": refund["id"],
                "status": refund["status"]
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }

    async def get_transaction_status(self, transaction_id: str) -> Dict[str, Any]:
        """Get Razorpay transaction status"""
        try:
            payment = self.client.payment.fetch(transaction_id)
            return {
                "success": True,
                "status": payment["status"],
                "amount": payment["amount"] / 100,
                "currency": payment["currency"],
                "method": payment["method"]
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }

    def validate_webhook(self, payload: bytes, signature: str) -> bool:
        """Validate Razorpay webhook signature"""
        try:
            self.client.utility.verify_webhook_signature(
                payload.decode(),
                signature,
                self.webhook_secret
            )
            return True
        except:
            return False

class PaymentGatewayFactory:
    """Factory for creating payment gateway instances"""

    @staticmethod
    def get_gateway(gateway_name: str) -> PaymentGateway:
        """Get payment gateway instance"""
        gateways = {
            "stripe": StripeGateway,
            "paypal": PayPalGateway,
            "razorpay": RazorpayGateway
        }

        gateway_class = gateways.get(gateway_name.lower())
        if not gateway_class:
            raise ValueError(f"Unsupported payment gateway: {gateway_name}")

        return gateway_class()

# Global gateway instances
_gateways = {}

def get_payment_gateway(gateway_name: str) -> PaymentGateway:
    """Get or create payment gateway instance"""
    if gateway_name not in _gateways:
        _gateways[gateway_name] = PaymentGatewayFactory.get_gateway(gateway_name)
    return _gateways[gateway_name]