"""Split page records into overlapping chunks"""

from langchain_text_splitters import RecursiveCharacterTextSplitter
from config import CHUNK_OVERLAP, CHUNK_SIZE

def chunk_pages(
    pages: list[dict],
    chunk_size: int = CHUNK_SIZE,
    chunk_overlap: int = CHUNK_OVERLAP,
) -> list[dict]:
    if chunk_overlap >= chunk_size:
        raise ValueError("chunk_overlap must be smaller than chunk_size.")

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
    )

    chunks = []
    for page in pages:
        for index, text in enumerate(splitter.split_text(page["text"])):
            chunks.append({
                "chunk_id": f"{page['source']}-p{page['page']}-c{index}",
                "source": page["source"],
                "page": page["page"],
                "text": text,
            })
    return chunks