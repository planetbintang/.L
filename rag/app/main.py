import hashlib
import os
from pathlib import Path
from typing import Optional

import psycopg
from pgvector.psycopg import register_vector
from fastapi import Depends, FastAPI, File, Header, HTTPException, UploadFile
from pydantic import BaseModel, Field
from sentence_transformers import SentenceTransformer

DATABASE_URL = os.environ["DATABASE_URL"]
API_KEY = os.environ["RAG_API_KEY"]
MODEL_NAME = os.getenv("EMBEDDING_MODEL", "sentence-transformers/all-MiniLM-L6-v2")
CHUNK_SIZE = int(os.getenv("CHUNK_SIZE", "1000"))
CHUNK_OVERLAP = int(os.getenv("CHUNK_OVERLAP", "150"))
TOP_K = int(os.getenv("TOP_K", "5"))
Path("/app/data").mkdir(parents=True, exist_ok=True)
app = FastAPI(title="PLANETBINTANG RAG API", version="0.1.0")
model: Optional[SentenceTransformer] = None

def db():
    conn = psycopg.connect(DATABASE_URL)
    register_vector(conn)
    return conn

def auth(x_api_key: str = Header(default="")):
    if not API_KEY or x_api_key != API_KEY:
        raise HTTPException(status_code=401, detail="Invalid API key")

def get_model():
    global model
    if model is None:
        model = SentenceTransformer(MODEL_NAME)
    return model

def chunks(text: str):
    text = text.strip()
    result, start = [], 0
    while start < len(text):
        end = min(len(text), start + CHUNK_SIZE)
        piece = text[start:end].strip()
        if piece:
            result.append(piece)
        if end >= len(text):
            break
        start = max(start + 1, end - CHUNK_OVERLAP)
    return result

@app.on_event("startup")
def startup():
    with db() as conn:
        conn.execute("CREATE EXTENSION IF NOT EXISTS vector")
        conn.execute("""CREATE TABLE IF NOT EXISTS rag_documents (
          id BIGSERIAL PRIMARY KEY, doc_id TEXT NOT NULL, filename TEXT NOT NULL,
          chunk_index INTEGER NOT NULL, content TEXT NOT NULL, checksum TEXT NOT NULL,
          embedding vector(384) NOT NULL, created_at TIMESTAMPTZ DEFAULT now(),
          UNIQUE(doc_id, chunk_index))""")
        conn.execute("CREATE INDEX IF NOT EXISTS rag_documents_embedding_idx ON rag_documents USING hnsw (embedding vector_cosine_ops)")
        conn.execute("CREATE INDEX IF NOT EXISTS rag_documents_doc_idx ON rag_documents (doc_id)")
        conn.commit()

@app.get("/health")
def health():
    with db() as conn:
        conn.execute("SELECT 1")
    return {"status": "ok", "service": "planetbintang-rag", "embedding_model": MODEL_NAME}

@app.post("/v1/ingest", dependencies=[Depends(auth)])
async def ingest(files: list[UploadFile] = File(...)):
    accepted, rejected = [], []
    for upload in files:
        name = Path(upload.filename or "document.txt").name
        if not name.lower().endswith(".txt"):
            rejected.append({"filename": name, "reason": "Only .txt files are accepted"})
            continue
        raw = await upload.read()
        if len(raw) > 20 * 1024 * 1024:
            rejected.append({"filename": name, "reason": "File exceeds 20 MB"})
            continue
        try:
            content = raw.decode("utf-8-sig")
        except UnicodeDecodeError:
            rejected.append({"filename": name, "reason": "File must be UTF-8"})
            continue
        pieces = chunks(content)
        if not pieces:
            rejected.append({"filename": name, "reason": "Empty document"})
            continue
        doc_id = hashlib.sha256(name.encode() + b"\0" + raw).hexdigest()
        vectors = get_model().encode(pieces, normalize_embeddings=True).tolist()
        with db() as conn:
            conn.execute("DELETE FROM rag_documents WHERE doc_id = %s", (doc_id,))
            for index, (piece, vector) in enumerate(zip(pieces, vectors)):
                conn.execute("INSERT INTO rag_documents (doc_id, filename, chunk_index, content, checksum, embedding) VALUES (%s,%s,%s,%s,%s,%s)", (doc_id, name, index, piece, doc_id, vector))
            conn.commit()
        accepted.append({"filename": name, "doc_id": doc_id, "chunks": len(pieces)})
    return {"accepted": accepted, "rejected": rejected}

class SearchRequest(BaseModel):
    query: str = Field(min_length=1, max_length=8000)
    top_k: int = Field(default=TOP_K, ge=1, le=20)

@app.post("/v1/search", dependencies=[Depends(auth)])
def search(body: SearchRequest):
    vector = get_model().encode([body.query], normalize_embeddings=True)[0].tolist()
    with db() as conn:
        rows = conn.execute("""SELECT filename, chunk_index, content, 1 - (embedding <=> %s) AS score
          FROM rag_documents ORDER BY embedding <=> %s LIMIT %s""", (vector, vector, body.top_k)).fetchall()
    return {"query": body.query, "results": [{"filename": r[0], "chunk": r[1], "content": r[2], "score": float(r[3])} for r in rows]}

@app.get("/v1/stats", dependencies=[Depends(auth)])
def stats():
    with db() as conn:
        docs, total = conn.execute("SELECT COUNT(DISTINCT doc_id), COUNT(*) FROM rag_documents").fetchone()
    return {"documents": docs, "chunks": total}

@app.post("/v1/ask", dependencies=[Depends(auth)])
def ask(body: SearchRequest):
    found = search(body)
    context = "\n\n".join(f"[{r['filename']} · chunk {r['chunk']}]\n{r['content']}" for r in found["results"])
    base_url, llm_key, llm_model = (os.getenv(k, "").strip() for k in ("LLM_BASE_URL", "LLM_API_KEY", "LLM_MODEL"))
    if base_url and llm_key and llm_model and context:
        from openai import OpenAI
        client = OpenAI(base_url=base_url, api_key=llm_key)
        response = client.chat.completions.create(model=llm_model, messages=[
          {"role": "system", "content": "Jawab dalam Bahasa Indonesia. Gunakan hanya konteks RAG. Jika konteks tidak memuat jawaban, katakan informasi belum tersedia. Sebutkan sumber."},
          {"role": "user", "content": f"Pertanyaan: {body.query}\n\nKonteks:\n{context}"}])
        answer = response.choices[0].message.content or ""
    else:
        answer = "Retrieval aktif. Konfigurasikan LLM_BASE_URL, LLM_API_KEY, dan LLM_MODEL pada server untuk jawaban generatif."
    return {"answer": answer, "sources": [{"filename": r["filename"], "chunk": r["chunk"], "score": r["score"]} for r in found["results"]]}

@app.delete("/v1/documents/{doc_id}", dependencies=[Depends(auth)])
def delete_document(doc_id: str):
    with db() as conn:
        result = conn.execute("DELETE FROM rag_documents WHERE doc_id = %s", (doc_id,))
        conn.commit()
    return {"deleted_rows": result.rowcount, "doc_id": doc_id}
