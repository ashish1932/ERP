import pytest
from services.email_service import send_email
import os

def test_send_email_success():
    """Test successful email sending (mock)."""
    result = send_email(
        to_email="test@example.com",
        subject="Test Subject",
        html_content="<h1>Test</h1>"
    )
    assert result is True

def test_send_email_with_special_characters():
    """Test email with special characters."""
    result = send_email(
        to_email="user+tag@example.com",
        subject="Special Subject: éñ",
        html_content="<p>Content with & < > \" ' </p>"
    )
    assert result is True

def test_send_email_empty_content():
    """Test email with empty content."""
    result = send_email(
        to_email="test@example.com",
        subject="",
        html_content=""
    )
    assert result is True

def test_send_email_long_content():
    """Test email with very long content."""
    long_content = "<p>" + "a" * 10000 + "</p>"
    result = send_email(
        to_email="test@example.com",
        subject="Long Email",
        html_content=long_content
    )
    assert result is True

def test_send_email_edge_cases():
    """Test edge cases for email sending."""
    # Very long email address
    long_email = "a" * 100 + "@example.com"
    result = send_email(
        to_email=long_email,
        subject="Edge Case",
        html_content="<p>Test</p>"
    )
    assert result is True

    # Email with multiple @ (invalid, but mock accepts)
    invalid_email = "test@@example.com"
    result = send_email(
        to_email=invalid_email,
        subject="Invalid Email",
        html_content="<p>Test</p>"
    )
    assert result is True