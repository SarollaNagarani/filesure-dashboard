import sys

from src.chunking import chunk_pages
from src.pdf_processor import PDFProcessingError, extract_pages

if len(sys.argv) != 2:
    sys.exit("Usage: python try_chunk.py <path-to-pdf>")

try:
    pages = extract_pages(sys.argv[1])
except PDFProcessingError as error:
    sys.exit(f"Error: {error}")

for size, overlap in [(300, 50), (800, 150), (1500, 200)]:
    chunks = chunk_pages(pages, size, overlap)
    print(f"size={size} overlap={overlap} -> {len(chunks)} chunks")

chunks = chunk_pages(pages)
for chunk in chunks[:2]:
    print(f"\n--- {chunk['chunk_id']} ({len(chunk['text'])} chars) ---")
    print(chunk["text"])