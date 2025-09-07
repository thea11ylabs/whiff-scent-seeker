"""
API Models for Whiff API

Shared Pydantic models used across both FastAPI and serverless functions.
Extracted from main.py to eliminate duplication.
"""

from typing import List, Literal, Optional
from pydantic import BaseModel, Field


class PriceRange(BaseModel):
    low: int = Field(ge=0, description="Minimum price, 0 for no minimum")
    high: int = Field(ge=-1, description="Maximum price, -1 for no maximum")


class OptionsResponse(BaseModel):
    gender: Literal["women", "men"]
    accords: List[str]
    notes: List[str]
    perfume_names: List[str]


class RecommendRequest(BaseModel):
    gender: Literal["women", "men"]
    preferred_accords: List[str] = Field(default_factory=list)
    preferred_notes: List[str] = Field(default_factory=list)
    dry_down_notes: List[str] = Field(default_factory=list)
    # 1..5 where 1 = niche/rare, 5 = popular
    commonality: int = Field(ge=1, le=5, default=3)
    # longevity filtering by concentration type
    longevity: Literal["any", "edt", "edp", "extrait"] = "any"
    top_n: int = Field(default=5, ge=1, le=20)
    # Optional fields for enhanced filtering
    specific_perfume: Optional[str] = None
    owned_perfumes: List[str] = Field(default_factory=list, description="Perfumes user owns (automatically excluded from results)")
    price_range: Optional[PriceRange] = None


class RecommendItem(BaseModel):
    name: str
    brand: str
    sex: Optional[str] = None
    main_accords: Optional[str] = None
    top_notes: Optional[str] = None
    middle_notes: Optional[str] = None
    base_notes: Optional[str] = None
    total_rating: Optional[str] = None
    score_total: float
    score_accord: Optional[float] = None
    score_notes: Optional[float] = None
    user_rating: float = 0.0  # The actual numeric user rating (e.g., 6.8)
    w_comm: float
    w_long: Optional[float] = None
    longevity: Optional[int] = None  # 1=EDT, 2=EDP, 3=Parfum/Extrait
    link: Optional[str] = None


class RecommendResponse(BaseModel):
    gender: Literal["women", "men"]
    results: List[RecommendItem]


class BrandItem(BaseModel):
    name: str
    count: int


class BrandsResponse(BaseModel):
    brands: List[BrandItem]
    total: int
    query: Optional[str] = None


class PerfumeItem(BaseModel):
    name: str
    brand: str
    gender: str


class BrandPerfumesResponse(BaseModel):
    brand: str
    perfumes: List[PerfumeItem]
    total: int
    returned: int


class HealthResponse(BaseModel):
    status: str
    message: Optional[str] = None
    data_loaded: bool
    mapping_loaded: bool
    women_count: Optional[int] = None
    men_count: Optional[int] = None
    error: Optional[str] = None


class ErrorResponse(BaseModel):
    error: str
    status_code: int
    details: Optional[dict] = None
