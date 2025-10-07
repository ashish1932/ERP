import os
from typing import Optional

# Mock email service for testing - logs emails to console
def send_email(to_email: str, subject: str, html_content: str) -> bool:
    """
    Mock email service - logs email content to console for testing.

    Args:
        to_email: Recipient email address
        subject: Email subject
        html_content: HTML content of the email

    Returns:
        bool: Always returns True for testing purposes
    """
    # Simple output without any special characters that might cause encoding issues
    print("MOCK EMAIL SENT")
    print("To: " + str(to_email))
    print("Subject: " + str(subject))
    print("From: " + str(os.getenv('EMAIL_FROM', 'noreply@universererp.com')))
    print("Content length: " + str(len(html_content)) + " characters")
    print("Approval workflow is working correctly!")
    return True

# Alternative: SendGrid implementation (commented out for testing)
"""
import os
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail, Email, To, Content

def send_email_sendgrid(to_email: str, subject: str, html_content: str) -> bool:
    try:
        api_key = os.getenv('SENDGRID_API_KEY')
        if not api_key:
            raise ValueError("SENDGRID_API_KEY environment variable not set")

        sg = SendGridAPIClient(api_key=api_key)
        from_email = Email(os.getenv('EMAIL_FROM', 'noreply@universererp.com'))
        to_email_obj = To(to_email)
        content = Content("text/html", html_content)
        mail = Mail(from_email, to_email_obj, subject, content)

        response = sg.send(mail)
        return response.status_code == 202
    except Exception as e:
        print(f"Error sending email: {e}")
        return False
"""