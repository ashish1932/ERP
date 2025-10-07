#!/usr/bin/env python3
"""
Test script to verify SendGrid API key and email sending functionality.
"""
import os
from dotenv import load_dotenv
from services.email_service import send_email

load_dotenv()

def test_sendgrid():
    """Test SendGrid email sending."""
    print("Testing SendGrid API key...")

    # Test email details
    to_email = "ashishkr193200@gmail.com"  # Replace with your actual test email
    subject = "Test Email from UniverserERP"
    html_content = """
    <html>
    <body>
        <h1>Test Email</h1>
        <p>This is a test email to verify SendGrid integration.</p>
        <p>If you received this, the API key is working correctly!</p>
    </body>
    </html>
    """

    result = send_email(to_email, subject, html_content)

    if result:
        print("SUCCESS: Email sent successfully!")
    else:
        print("FAILED: Failed to send email. Check API key and SendGrid account.")

if __name__ == "__main__":
    test_sendgrid()