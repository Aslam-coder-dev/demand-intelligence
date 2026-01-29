import os
import math
from typing import List, Optional
from sqlalchemy.orm import Session
from models import Cluster
from openai import OpenAI

def generate_embedding(text: str) -> List[float]:
    api_key = os.environ.get("OPENAI_API_KEY")
    if not api_key:
        raise ValueError("OPENAI_API_KEY environment variable is not set. Embedding generation failed.")

    client = OpenAI(api_key=api_key)
    
    response = client.embeddings.create(
        input=text,
        model="text-embedding-3-small"
    )
    
    embedding = response.data[0].embedding
    norm = math.sqrt(sum(x * x for x in embedding))
    
    if norm == 0:
        return embedding
        
    return [x / norm for x in embedding]

def cosine_similarity(vec1: List[float], vec2: List[float]) -> float:
    """
    Calculates cosine similarity between two vectors.
    """
    if not vec1 or not vec2:
        return 0.0
    
    dot_product = sum(a * b for a, b in zip(vec1, vec2))
    norm_a = math.sqrt(sum(a * a for a in vec1))
    norm_b = math.sqrt(sum(b * b for b in vec2))
    
    if norm_a == 0 or norm_b == 0:
        return 0.0
        
    return dot_product / (norm_a * norm_b)

def find_matching_cluster(db: Session, embedding: List[float], threshold: float = 0.8) -> Optional[Cluster]:
    clusters = db.query(Cluster).all()
    best_match = None
    best_score = -1.0
    
    from models import Demand
    
    for cluster in clusters:
        representative_demand = db.query(Demand).filter(Demand.cluster_id == cluster.id).first()
        if representative_demand and representative_demand.embedding:
            score = cosine_similarity(embedding, representative_demand.embedding)
            if score > best_score and score >= threshold:
                best_score = score
                best_match = cluster
                
    return best_match
