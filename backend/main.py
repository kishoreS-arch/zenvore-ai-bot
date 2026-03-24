"""
Zenvora AI - FastAPI Backend
POST /chat   – Accepts user message + Firebase ID token, returns AI response
GET  /health – Health check
"""
import os
import json
import re
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import FastAPI, HTTPException, Header, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODEL = "llama-3.1-8b-instant"
FIREBASE_CREDS_JSON = os.getenv("FIREBASE_CREDENTIALS_JSON", "")  # JSON string
FIREBASE_CREDS_FILE = os.getenv("FIREBASE_CREDENTIALS_FILE", "firebase_credentials.json")

SYSTEM_PROMPT = """You are Zenvora AI Assistant.

Rules:
1. Answer ONLY using the provided context.
2. Do NOT guess or generate information not found in the context.
3. If the answer is not found in the context, say exactly:
   "I don't have that information about Zenvora yet."
4. Keep answers clear, concise, and professional.
5. Always represent Zenvora club accurately.
6. Format your response nicely using bullet points or numbered lists where relevant."""

# ---------------------------------------------------------------------------
# Firebase Admin setup
# ---------------------------------------------------------------------------
def _init_firebase():
    import firebase_admin
    from firebase_admin import credentials, auth

    if firebase_admin._apps:
        return  # Already initialized

    if FIREBASE_CREDS_JSON:
        cred_dict = json.loads(FIREBASE_CREDS_JSON)
        cred = credentials.Certificate(cred_dict)
    elif os.path.exists(FIREBASE_CREDS_FILE):
        cred = credentials.Certificate(FIREBASE_CREDS_FILE)
    else:
        # Development mode – skip Firebase init (token verification will be skipped)
        print("[WARNING] No Firebase credentials found – running in DEV mode (no auth)")
        return

    firebase_admin.initialize_app(cred)
    print("[Firebase] Admin SDK initialized")


def _verify_token(token: str) -> str:
    """Verify Firebase ID token and return UID. Returns 'dev-user' in dev mode."""
    try:
        import firebase_admin
        from firebase_admin import auth

        if not firebase_admin._apps:
            return "dev-user"  # Dev mode

        decoded = auth.verify_id_token(token)
        return decoded["uid"]
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Invalid or expired token: {str(e)}")


# ---------------------------------------------------------------------------
# Groq client
# ---------------------------------------------------------------------------
def _chat_with_groq(context: str, user_message: str) -> str:
    from groq import Groq

    client = Groq(api_key=GROQ_API_KEY)

    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {
            "role": "user",
            "content": f"""Context from Zenvora knowledge base:
---
{context}
---

Question: {user_message}""",
        },
    ]

    completion = client.chat.completions.create(
        model=GROQ_MODEL,
        messages=messages,
        temperature=0.2,
        max_tokens=1024,
    )

    return completion.choices[0].message.content.strip()


# ---------------------------------------------------------------------------
# Lifespan – load RAG at startup
# ---------------------------------------------------------------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    from rag_engine import load_knowledge_base
    load_knowledge_base()
    yield


# ---------------------------------------------------------------------------
# App
# ---------------------------------------------------------------------------
app = FastAPI(title="Zenvora AI Backend", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict to your domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------
class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None


class ChatResponse(BaseModel):
    response: str
    session_id: Optional[str] = None


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
@app.get("/health")
def health():
    return {"status": "ok", "service": "Zenvora AI Backend"}


@app.post("/chat", response_model=ChatResponse)
async def chat(
    body: ChatRequest,
    authorization: Optional[str] = Header(default=None),
):
    # 1. Token verification (optional in dev mode)
    uid = "anonymous"
    if authorization:
        scheme, _, token = authorization.partition(" ")
        if scheme.lower() == "bearer" and token:
            uid = _verify_token(token)

    # 2. Input validation
    message = body.message.strip()
    if not message:
        raise HTTPException(status_code=400, detail="Message cannot be empty")
    if len(message) > 2000:
        raise HTTPException(status_code=400, detail="Message too long (max 2000 chars)")

    # 3. RAG retrieval
    from rag_engine import retrieve
    context = retrieve(message, top_k=4)

    # 4. Generate response via Groq
    if not GROQ_API_KEY:
        return ChatResponse(
            response="[Dev mode] GROQ_API_KEY not set. Context retrieved:\n\n" + context[:500],
            session_id=body.session_id,
        )

    response_text = _chat_with_groq(context, message)

    return ChatResponse(response=response_text, session_id=body.session_id)


# ---------------------------------------------------------------------------
# Dev entrypoint
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    import uvicorn
    _init_firebase()
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
