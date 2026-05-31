from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class RuleBase(BaseModel):
    event_name: str
    recurrence: str = "all"

class RuleCreate(RuleBase):
    recipe_id: int

class RuleResponse(RuleBase):
    id: int
    recipe_id: int

    class Config:
        from_attributes = True

class RecipeBase(BaseModel):
    name: str
    ingredients: List[str]
    instructions: Optional[str] = None

class RecipeCreate(RecipeBase):
    pass

class RecipeResponse(RecipeBase):
    id: int
    created_at: datetime
    rules: List[RuleResponse] = []

    class Config:
        from_attributes = True

class NoteTextRequest(BaseModel):
    text: str

class PanchangamDayInfo(BaseModel):
    date: str  # YYYY-MM-DD
    tithi: str
    nakshatram: str
    special_days: List[str]

class TodayCalendarResponse(BaseModel):
    calendar: PanchangamDayInfo
    recipes: List[RecipeResponse]
