import sys
import os
from dotenv import load_dotenv

# Add current directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from rag_engine import retrieve, load_knowledge_base
from groq import Groq

# Load .env
load_dotenv()

def test_rag(query):
    # Load knowledge base first
    load_knowledge_base()
    
    # Retrieve context
    context = retrieve(query)
    print(f"\n--- QUERY: {query} ---")
    print(f"--- CONTEXT RETRIEVED: ---\n{context[:500]}...\n")

    # Call Groq
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        print("Error: No GROQ_API_KEY found!")
        return

    client = Groq(api_key=api_key)
    
    SYSTEM_PROMPT = """You are Zenvora AI, a professional chatbot for the Zenvora club.
    Use ONLY the context below to answer questions. If the answer is not in context, say 'I don't have that information about Zenvora yet.'
    
    CONTEXT:
    {context}
    """
    
    chat_completion = client.chat.completions.create(
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT.format(context=context)},
            {"role": "user", "content": query},
        ],
        model="llama-3.1-8b-instant",
        temperature=0.1,
    )
    
    print("--- AI RESPONSE: ---")
    print(chat_completion.choices[0].message.content)

if __name__ == "__main__":
    if len(sys.argv) > 1:
        test_rag(sys.argv[1])
    else:
        test_rag("Who is the president of Zenvora?")
