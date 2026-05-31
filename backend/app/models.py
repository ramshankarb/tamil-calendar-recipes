from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime
from sqlalchemy.orm import relationship
import datetime
from .database import Base

class Recipe(Base):
    __tablename__ = "recipes"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    ingredients = Column(Text, nullable=False)  # Stored as JSON string
    instructions = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    rules = relationship("Rule", back_populates="recipe", cascade="all, delete-orphan")

class Rule(Base):
    __tablename__ = "rules"

    id = Column(Integer, primary_key=True, index=True)
    recipe_id = Column(Integer, ForeignKey("recipes.id"), nullable=False)
    event_name = Column(String, index=True, nullable=False)  # e.g., 'Amavasai', 'Ekadasi'
    recurrence = Column(String, default="all")  # e.g., 'all'

    # Relationships
    recipe = relationship("Recipe", back_populates="rules")

class EventCache(Base):
    __tablename__ = "event_cache"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(String, unique=True, index=True, nullable=False)  # Format: 'YYYY-MM-DD'
    tithi = Column(String, nullable=False)
    nakshatram = Column(String, nullable=False)
    special_days = Column(Text, nullable=False)  # Stored as JSON string array
    calculated_at = Column(DateTime, default=datetime.datetime.utcnow)
