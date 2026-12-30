from pydantic import BaseModel
from typing import Optional, List


class EmbeddingResponse(BaseModel):
    success: bool
    parent_id: str
    embedding: List[float]
    message: str


class VerifyResponse(BaseModel):
    success: bool
    matched: bool
    parent_id: Optional[str] = None
    confidence: float
    message: str


class HealthResponse(BaseModel):
    status: str
    service: str
    model: str
