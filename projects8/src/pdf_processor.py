"""Extract text from a PDF, One record per page"""
from pathlib import Path
import pymupdf

class PDFProcessingError(Exception):
    """Raised When a PDF Cannot be Used"""

def extract_pages(file_path: str)->list[dict]:
    path = Path(file_path)
    if not path.is_file():
        raise PDFProcessingError(f"File not foumd : {path}")
    if path.suffix.lower()!=".pdf":
        raise PDFProcessingError("only PDF files are supported")

    try :
        doc=pymupdf.open(path)
    except Exception as error:
        raise PDFProcessingError(f"Cannot open PDF:{error}") from error

    with doc :
        if doc.needs_pass:
            raise PDFProcessingError("PDF is Password protected")
        pages = []
        for number, page in enumerate(doc,start=1):
            text = page.get_text("text",sort=True).strip()
            if text:
                pages.append({
                    "source": path.name,
                    "page": number,
                    "total_pages": doc.page_count,
                    "text": text,
                })

    if not pages:
        raise PDFProcessingError("NO text found The PDF may be empty or scanned")
    return pages