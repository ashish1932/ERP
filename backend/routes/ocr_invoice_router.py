from fastapi import APIRouter, UploadFile, File, HTTPException
from bson import ObjectId
from database import db
from models.ocr_invoice import OCRInvoice, InvoiceUploadResponse
from services.textract_service import TextractService
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

router = APIRouter()
collection = db.ocr_invoices
textract_service = TextractService()

@router.post("/upload", response_model=InvoiceUploadResponse)
async def upload_invoice_image(file: UploadFile = File(...)):
    """
    Upload an invoice image and process it with OCR
    """
    try:
        # Validate file type
        if not file.content_type.startswith('image/'):
            raise HTTPException(status_code=400, detail="File must be an image")

        # Read file content
        image_bytes = await file.read()

        # Extract text using Textract
        ocr_result = await textract_service.extract_text_from_image(image_bytes)

        if not ocr_result['success']:
            # Save failed processing record
            failed_invoice = OCRInvoice(
                filename=file.filename,
                extracted_text="",
                parsed_data={},
                status="failed",
                created_at=datetime.utcnow()
            )
            failed_dict = failed_invoice.dict(exclude_unset=True)
            result = await collection.insert_one(failed_dict)

            return InvoiceUploadResponse(
                success=False,
                message="OCR processing failed",
                error=ocr_result.get('error', 'Unknown error'),
                invoice_id=str(result.inserted_id)
            )

        # Parse the extracted text
        parsed_data = textract_service.parse_invoice_data(ocr_result['text_lines'])

        # Calculate average confidence
        confidence_scores = [line['confidence'] for line in ocr_result['text_lines']]
        avg_confidence = sum(confidence_scores) / len(confidence_scores) if confidence_scores else 0

        # Create OCR invoice record
        ocr_invoice = OCRInvoice(
            filename=file.filename,
            extracted_text=ocr_result['full_text'],
            parsed_data=parsed_data,
            confidence_score=avg_confidence,
            status="processed",
            vendor=parsed_data.get('vendor'),
            invoice_date=parsed_data.get('date'),
            total_amount=parsed_data.get('amount'),
            invoice_number=parsed_data.get('invoice_number'),
            created_at=datetime.utcnow()
        )

        # Save to database
        invoice_dict = ocr_invoice.dict(exclude_unset=True)
        result = await collection.insert_one(invoice_dict)
        ocr_invoice.id = str(result.inserted_id)

        return InvoiceUploadResponse(
            success=True,
            message="Invoice processed successfully",
            invoice_id=ocr_invoice.id,
            parsed_data=parsed_data
        )

    except Exception as e:
        logger.error(f"Error processing invoice upload: {e}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.get("/")
async def get_ocr_invoices():
    """
    Get all OCR processed invoices
    """
    items = []
    async for item in collection.find():
        item["id"] = str(item["_id"])
        del item["_id"]
        items.append(item)
    return items

@router.get("/{invoice_id}")
async def get_ocr_invoice(invoice_id: str):
    """
    Get a specific OCR invoice by ID
    """
    item = await collection.find_one({"_id": ObjectId(invoice_id)})
    if not item:
        raise HTTPException(status_code=404, detail="OCR invoice not found")
    item["_id"] = str(item["_id"])
    return OCRInvoice(**item)

@router.put("/{invoice_id}")
async def update_ocr_invoice(invoice_id: str, invoice: OCRInvoice):
    """
    Update an OCR invoice (for manual corrections)
    """
    invoice_dict = invoice.dict(exclude_unset=True)
    result = await collection.replace_one({"_id": ObjectId(invoice_id)}, invoice_dict)
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="OCR invoice not found")
    invoice.id = invoice_id
    return invoice

@router.delete("/{invoice_id}")
async def delete_ocr_invoice(invoice_id: str):
    """
    Delete an OCR invoice
    """
    result = await collection.delete_one({"_id": ObjectId(invoice_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="OCR invoice not found")
    return {"message": "OCR invoice deleted"}