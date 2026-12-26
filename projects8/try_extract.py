import sys
from src.pdf_processor import PDFProcessingError, extract_pages

if len(sys.argv) != 2 :
    sys.exit("Usage: python try_extract.py <path-to-pdf>")
try:
    pages = extract_pages(sys.argv[1])
except PDFProcessingError as error:
    sys.exit(f"Error: {error}")

print(f"Pages with text : {len(pages)}")
for p in pages[:3]:
    print(f"\n--- {p['source']} | page {p['page']} of {p['total_pages']} ---")
    print(p["text"][:300])