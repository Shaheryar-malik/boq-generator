from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
import io

def generate_pdf(data: dict) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, topMargin=0.8*inch, bottomMargin=0.8*inch)
    styles = getSampleStyleSheet()
    elements = []

    # Header
    title_style = ParagraphStyle('title', fontSize=20, fontName='Helvetica-Bold', textColor=colors.HexColor('#1a1a2e'), spaceAfter=4)
    sub_style = ParagraphStyle('sub', fontSize=10, fontName='Helvetica', textColor=colors.HexColor('#666666'), spaceAfter=20)

    elements.append(Paragraph("Chughtaiz", title_style))
    elements.append(Paragraph("Bill of Quantities — Premium Kitchens & Wardrobes", sub_style))
    elements.append(Spacer(1, 0.2*inch))

    if data.get("summary"):
        elements.append(Paragraph(f"Project: {data['summary']}", styles['Normal']))
        elements.append(Spacer(1, 0.2*inch))

    # Table
    headers = ["#", "Category", "Description", "Material", "Unit", "Qty", "Unit Price (PKR)", "Total (PKR)"]
    rows = [headers]

    for item in data.get("items", []):
        rows.append([
            str(item.get("id", "")),
            item.get("category", ""),
            item.get("description", ""),
            item.get("material", ""),
            item.get("unit", ""),
            str(item.get("quantity", "")),
            f"{item.get('unit_price', 0):,}",
            f"{item.get('total', 0):,}",
        ])

    grand_total = sum(i.get("total", 0) for i in data.get("items", []))
    rows.append(["", "", "", "", "", "", "Grand Total", f"PKR {grand_total:,}"])

    table = Table(rows, colWidths=[0.3*inch, 0.9*inch, 1.4*inch, 1.2*inch, 0.5*inch, 0.4*inch, 1.1*inch, 1.1*inch])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#1a1a2e')),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('FONTSIZE', (0,0), (-1,0), 9),
        ('ROWBACKGROUNDS', (0,1), (-1,-2), [colors.HexColor('#f8f8f8'), colors.white]),
        ('FONTSIZE', (0,1), (-1,-1), 8),
        ('BACKGROUND', (0,-1), (-1,-1), colors.HexColor('#e8f4f8')),
        ('FONTNAME', (0,-1), (-1,-1), 'Helvetica-Bold'),
        ('ALIGN', (5,0), (-1,-1), 'RIGHT'),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#dddddd')),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
    ]))

    elements.append(table)
    doc.build(elements)
    buffer.seek(0)
    return buffer.read()