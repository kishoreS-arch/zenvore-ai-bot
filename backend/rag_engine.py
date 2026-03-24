import os
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Constants
KB_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "knowledge_base")
CHUNKS = []
VECTORIZER = TfidfVectorizer(stop_words='english')
KB_VECTORS = None

def load_knowledge_base():
    """Loads text files from the knowledge base directory and creates chunks."""
    global CHUNKS, KB_VECTORS, VECTORIZER
    CHUNKS = []
    
    if not os.path.exists(KB_DIR):
        print(f"Warning: Knowledge base directory not found at {KB_DIR}")
        return

    for filename in os.listdir(KB_DIR):
        if filename.endswith(".txt"):
            path = os.path.join(KB_DIR, filename)
            with open(path, "r", encoding="utf-8") as f:
                content = f.read()
                # Split into paragraphs or chunks of ~500 chars
                paragraphs = [p.strip() for p in content.split("\n\n") if p.strip()]
                for p in paragraphs:
                    CHUNKS.append(f"[{filename}] {p}")

    if not CHUNKS:
        print("Warning: No context found in knowledge base.")
        return

    # Create TF-IDF vectors
    KB_VECTORS = VECTORIZER.fit_transform(CHUNKS)
    print(f"Loaded {len(CHUNKS)} chunks from knowledge base.")

def retrieve(query, top_k=3):
    """Retrieves top_k relevant chunks for the given query."""
    global CHUNKS, KB_VECTORS, VECTORIZER
    
    if KB_VECTORS is None:
        raise RuntimeError("Knowledge base not loaded. Call load_knowledge_base() first.")

    # Vectorize query
    query_vector = VECTORIZER.transform([query])
    
    # Calculate cosine similarity
    similarities = cosine_similarity(query_vector, KB_VECTORS).flatten()
    
    # Get top_k indices
    top_indices = np.argsort(similarities)[-top_k:][::-1]
    
    # Filter out zero similarity results if possible
    results = [CHUNKS[i] for i in top_indices if similarities[i] > 0]
    
    if not results:
        return "No relevant information found in the knowledge base."
        
    return "\n\n".join(results)
