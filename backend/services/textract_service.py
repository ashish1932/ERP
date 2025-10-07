import boto3
import os
from typing import Dict, List, Optional
from botocore.exceptions import ClientError
import logging

logger = logging.getLogger(__name__)

class TextractService:
    def __init__(self):
        self.client = boto3.client(
            'textract',
            aws_access_key_id=os.getenv('AWS_ACCESS_KEY_ID'),
            aws_secret_access_key=os.getenv('AWS_SECRET_ACCESS_KEY'),
            region_name=os.getenv('AWS_REGION', 'us-east-1')
        )

    async def extract_text_from_image(self, image_bytes: bytes) -> Dict:
        """
        Extract text from invoice image using AWS Textract
        """
        try:
            response = self.client.detect_document_text(
                Document={'Bytes': image_bytes}
            )

            # Extract all text lines
            text_lines = []
            for item in response['Blocks']:
                if item['BlockType'] == 'LINE':
                    text_lines.append({
                        'text': item['Text'],
                        'confidence': item['Confidence'],
                        'bounding_box': item['Geometry']['BoundingBox']
                    })

            return {
                'success': True,
                'text_lines': text_lines,
                'full_text': ' '.join([line['text'] for line in text_lines])
            }

        except ClientError as e:
            logger.error(f"Textract error: {e}")
            return {
                'success': False,
                'error': str(e),
                'text_lines': [],
                'full_text': ''
            }

    def parse_invoice_data(self, text_lines: List[Dict]) -> Dict:
        """
        Parse extracted text to extract invoice fields
        """
        parsed_data = {
            'vendor': None,
            'date': None,
            'amount': None,
            'invoice_number': None,
            'items': []
        }

        full_text = ' '.join([line['text'] for line in text_lines]).upper()

        # Simple parsing logic - can be enhanced with regex and ML
        lines = [line['text'].upper() for line in text_lines]

        # Find vendor (usually first non-empty line or after "FROM" or "BILL FROM")
        for line in lines:
            if line.strip() and not any(keyword in line for keyword in ['INVOICE', 'DATE', 'AMOUNT', 'TOTAL']):
                if len(line.strip()) > 3:  # Avoid short lines
                    parsed_data['vendor'] = line.strip().title()
                    break

        # Find date
        import re
        date_patterns = [
            r'\b(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})\b',  # MM/DD/YYYY or DD/MM/YYYY
            r'\b(\d{2,4}[/-]\d{1,2}[/-]\d{1,2})\b',  # YYYY/MM/DD
            r'\b(\w+ \d{1,2}, \d{4})\b'  # Month DD, YYYY
        ]
        for pattern in date_patterns:
            match = re.search(pattern, full_text)
            if match:
                parsed_data['date'] = match.group(1)
                break

        # Find amount (look for patterns with currency symbols or TOTAL)
        amount_patterns = [
            r'\bTOTAL[:\s]*\$?(\d+(?:,\d{3})*(?:\.\d{2})?)\b',
            r'\bAMOUNT[:\s]*\$?(\d+(?:,\d{3})*(?:\.\d{2})?)\b',
            r'\$\s*(\d+(?:,\d{3})*(?:\.\d{2})?)',
            r'(\d+(?:,\d{3})*(?:\.\d{2})?)\s*\$'
        ]
        for pattern in amount_patterns:
            match = re.search(pattern, full_text)
            if match:
                parsed_data['amount'] = float(match.group(1).replace(',', ''))
                break

        # Find invoice number
        invoice_patterns = [
            r'\bINVOICE\s*#?\s*[:\-]?\s*([A-Z0-9\-]+)\b',
            r'\bINV\s*#?\s*[:\-]?\s*([A-Z0-9\-]+)\b',
            r'\bNUMBER[:\s]*([A-Z0-9\-]+)\b'
        ]
        for pattern in invoice_patterns:
            match = re.search(pattern, full_text)
            if match:
                parsed_data['invoice_number'] = match.group(1)
                break

        return parsed_data