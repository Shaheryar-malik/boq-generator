from fastapi import APIRouter
from pydantic import BaseModel
from services.ai import extract_boq
from services.pdf import generate_pdf
from fastapi.responses import StreamingResponse
import io

router = APIRouter()

class DescriptionInput(BaseModel):
    description: str

class ModifyInput(BaseModel):
    items: list
    instruction: str

@router.post("/extract")
async def extract(input: DescriptionInput):
    result = await extract_boq(input.description)
    return result

@router.post("/modify")
async def modify(input: ModifyInput):
    prompt = f"Current BOQ items: {input.items}\nModification: {input.instruction}\nReturn updated items as JSON only."
    result = await extract_boq(prompt)
    return result

@router.post("/export")
async def export(data: dict):
    pdf_bytes = generate_pdf(data)
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=BOQ.pdf"}
    )