import chromadb
from chromadb.utils.embedding_functions import OpenAIEmbeddingFunction

_client = None

def get_chroma_collection():
    global _client
    if _client is None:
        _client = chromadb.HttpClient(host="chromaDb", port=8000)
    embedding_function = OpenAIEmbeddingFunction(api_key_env_var="OPENAI_API_KEY")
    return _client.get_or_create_collection(name="ai-clinic", embedding_function=embedding_function)


def chunk_text(text: str, chunk_size: int = 200) -> list[str]:
    """Splits long text into smaller chunks."""
    words = text.split(" ")
    chunks = []
    current_chunk = []
    current_length = 0

    for word in words:
        current_chunk.append(word)
        current_length += len(word) + 1
        if current_length >= chunk_size:
            chunks.append(" ".join(current_chunk))
            current_chunk = []
            current_length = 0

    if current_chunk:
        chunks.append(" ".join(current_chunk))
    return chunks


async def addReportToChroma(text: str, report_id: str):
    collection = get_chroma_collection()
    chunks = chunk_text(text)
    for i, chunk in enumerate(chunks):
        collection.add(
            documents=[chunk],
            # ✅ Store report_id in metadata
            metadatas=[{"report_id": report_id}],
            ids=[f"report_chunk_{report_id}_{i}"]
        )


def queryChroma(text: str, report_id: str):
    collection = get_chroma_collection()
    results = collection.query(
        query_texts=[text],
        n_results=5,
        where={"report_id": report_id}
    )
    return results
