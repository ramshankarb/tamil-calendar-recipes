import os
import json
import datetime
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional

from . import models, schemas, database, panchangam, llm_parser, transcription

# Initialize SQLite database tables
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="Tamil Calendar Smart Recipe & Meal Planner API")

# Enable CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Helper to get cached or compute new panchangam data
def get_or_create_panchangam(date_str: str, db: Session) -> models.EventCache:
    db_event = db.query(models.EventCache).filter(models.EventCache.date == date_str).first()
    if db_event:
        return db_event
        
    # Calculate fresh panchangam details
    info = panchangam.calculate_panchangam_for_date(date_str)
    
    db_event = models.EventCache(
        date=date_str,
        tithi=info["tithi"],
        nakshatram=info["nakshatram"],
        special_days=json.dumps(info["special_days"]),
        calculated_at=datetime.datetime.utcnow()
    )
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return db_event

# Helper to format Recipe response (deserialize JSON ingredients)
def format_recipe(db_recipe: models.Recipe) -> dict:
    try:
        ingredients_list = json.loads(db_recipe.ingredients)
    except Exception:
        ingredients_list = []
        
    return {
        "id": db_recipe.id,
        "name": db_recipe.name,
        "ingredients": ingredients_list,
        "instructions": db_recipe.instructions,
        "created_at": db_recipe.created_at,
        "rules": [{"id": r.id, "recipe_id": r.recipe_id, "event_name": r.event_name, "recurrence": r.recurrence} for r in db_recipe.rules]
    }

@app.get("/api/calendar/today", response_model=schemas.TodayCalendarResponse)
def get_today_calendar(db: Session = Depends(database.get_db)):
    # Get today's local date (formatted as YYYY-MM-DD)
    today_str = datetime.date.today().isoformat()
    
    # Get or calculate calendar details
    db_event = get_or_create_panchangam(today_str, db)
    special_days = json.loads(db_event.special_days)
    
    # Find any active rules matching today's special days
    recipes = []
    if special_days:
        matching_rules = db.query(models.Rule).filter(models.Rule.event_name.in_(special_days)).all()
        recipe_ids = list(set([r.recipe_id for r in matching_rules]))
        
        db_recipes = db.query(models.Recipe).filter(models.Recipe.id.in_(recipe_ids)).all()
        recipes = [format_recipe(r) for r in db_recipes]
        
    return {
        "calendar": {
            "date": today_str,
            "tithi": db_event.tithi,
            "nakshatram": db_event.nakshatram,
            "special_days": special_days
        },
        "recipes": recipes
    }

@app.get("/api/calendar/month")
def get_month_calendar(
    year: int = Query(None), 
    month: int = Query(None), 
    db: Session = Depends(database.get_db)
):
    if not year or not month:
        today = datetime.date.today()
        year = today.year
        month = today.month
        
    # Get all days of the specified month
    start_date = datetime.date(year, month, 1)
    if month == 12:
        end_date = datetime.date(year + 1, 1, 1)
    else:
        end_date = datetime.date(year, month + 1, 1)
        
    days_data = []
    curr = start_date
    while curr < end_date:
        date_str = curr.isoformat()
        db_event = get_or_create_panchangam(date_str, db)
        special_days = json.loads(db_event.special_days)
        
        # Check active recipe rules count for this day
        recipe_count = 0
        if special_days:
            recipe_count = db.query(models.Rule).filter(models.Rule.event_name.in_(special_days)).count()
            
        days_data.append({
            "date": date_str,
            "day": curr.day,
            "tithi": db_event.tithi,
            "nakshatram": db_event.nakshatram,
            "special_days": special_days,
            "recipe_count": recipe_count
        })
        curr += datetime.timedelta(days=1)
        
    return days_data

@app.post("/api/notes/text")
def create_recipe_from_text(payload: schemas.NoteTextRequest, db: Session = Depends(database.get_db)):
    # Parse text to extract structure
    parsed = llm_parser.parse_note_with_llm(payload.text)
    
    # Save to DB
    db_recipe = models.Recipe(
        name=parsed["dish_name"],
        ingredients=json.dumps(parsed["ingredients"]),
        instructions=parsed.get("instructions", "")
    )
    db.add(db_recipe)
    db.commit()
    db.refresh(db_recipe)
    
    db_rule = models.Rule(
        recipe_id=db_recipe.id,
        event_name=parsed["target_event"],
        recurrence=parsed.get("recurrence", "all")
    )
    db.add(db_rule)
    db.commit()
    
    db.refresh(db_recipe)
    return {
        "recipe": format_recipe(db_recipe),
        "parsed": parsed
    }

@app.post("/api/notes/audio")
def create_recipe_from_audio(file: UploadFile = File(...), db: Session = Depends(database.get_db)):
    try:
        file_bytes = file.file.read()
        transcription_text = transcription.transcribe_audio(file_bytes, file.filename)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Audio processing failed: {str(e)}")
        
    # Parse transcribed text to extract recipe rules
    parsed = llm_parser.parse_note_with_llm(transcription_text)
    
    # Save to DB
    db_recipe = models.Recipe(
        name=parsed["dish_name"],
        ingredients=json.dumps(parsed["ingredients"]),
        instructions=parsed.get("instructions", "")
    )
    db.add(db_recipe)
    db.commit()
    db.refresh(db_recipe)
    
    db_rule = models.Rule(
        recipe_id=db_recipe.id,
        event_name=parsed["target_event"],
        recurrence=parsed.get("recurrence", "all")
    )
    db.add(db_rule)
    db.commit()
    
    db.refresh(db_recipe)
    return {
        "transcription": transcription_text,
        "recipe": format_recipe(db_recipe),
        "parsed": parsed
    }

@app.get("/api/recipes", response_model=List[schemas.RecipeResponse])
def get_all_recipes(db: Session = Depends(database.get_db)):
    db_recipes = db.query(models.Recipe).order_by(models.Recipe.created_at.desc()).all()
    return [format_recipe(r) for r in db_recipes]

@app.delete("/api/recipes/{recipe_id}")
def delete_recipe(recipe_id: int, db: Session = Depends(database.get_db)):
    db_recipe = db.query(models.Recipe).filter(models.Recipe.id == recipe_id).first()
    if not db_recipe:
        raise HTTPException(status_code=404, detail="Recipe not found")
    db.delete(db_recipe)
    db.commit()
    return {"message": "Recipe deleted successfully"}
