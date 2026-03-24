from fastapi import FastAPI, APIRouter, HTTPException, Depends, File, UploadFile, Response, Query, Header
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
import requests

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Object Storage Config
STORAGE_URL = "https://integrations.emergentagent.com/objstore/api/v1/storage"
EMERGENT_KEY = os.environ.get("EMERGENT_LLM_KEY")
APP_NAME = "nc-ritual-app"
storage_key = None

# JWT Config
JWT_SECRET = os.environ.get("JWT_SECRET", "nc-ritual-secret-key-2025")
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 72

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ==================== STORAGE FUNCTIONS ====================
def init_storage():
    global storage_key
    if storage_key:
        return storage_key
    try:
        resp = requests.post(f"{STORAGE_URL}/init", json={"emergent_key": EMERGENT_KEY}, timeout=30)
        resp.raise_for_status()
        storage_key = resp.json()["storage_key"]
        logger.info("Storage initialized successfully")
        return storage_key
    except Exception as e:
        logger.error(f"Storage init failed: {e}")
        return None

def put_object(path: str, data: bytes, content_type: str) -> dict:
    key = init_storage()
    if not key:
        raise HTTPException(status_code=500, detail="Storage not initialized")
    resp = requests.put(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key, "Content-Type": content_type},
        data=data, timeout=120
    )
    resp.raise_for_status()
    return resp.json()

def get_object(path: str) -> tuple:
    key = init_storage()
    if not key:
        raise HTTPException(status_code=500, detail="Storage not initialized")
    resp = requests.get(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key}, timeout=60
    )
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")

# ==================== MODELS ====================
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    language: str = "en"
    onboarding_completed: bool = False
    wheel_of_life_completed: bool = False

class TokenResponse(BaseModel):
    token: str
    user: UserResponse

class VisionBoardCreate(BaseModel):
    title: str
    background_type: str = "color"  # color, image, gif
    background_value: str = "#0A0908"
    elements: List[dict] = []
    sounds: List[dict] = []

class VisionBoardUpdate(BaseModel):
    title: Optional[str] = None
    background_type: Optional[str] = None
    background_value: Optional[str] = None
    elements: Optional[List[dict]] = None
    sounds: Optional[List[dict]] = None

class ActionPlannerCreate(BaseModel):
    goal_title: str
    target_date: str
    action_steps: List[dict] = []
    milestones: List[dict] = []
    emotional_state: str = ""
    motivational_quote: str = ""

class ReminderCreate(BaseModel):
    reminder_type: str  # take5, breathing, manifestation, action_planner, board_review
    time: str  # HH:MM format
    days: List[str] = []  # mon, tue, wed, thu, fri, sat, sun
    enabled: bool = True
    board_id: Optional[str] = None

class WheelOfLifeData(BaseModel):
    health: int = 5
    wealth: int = 5
    love: int = 5
    career: int = 5
    personal_growth: int = 5
    fun_recreation: int = 5
    physical_environment: int = 5
    family_friends: int = 5
    focus_area: str = ""

class ContactMessage(BaseModel):
    subject: str
    message: str

# ==================== AUTH HELPERS ====================
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode(), hashed.encode())

def create_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS),
        "iat": datetime.now(timezone.utc)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        user = await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ==================== AUTH ROUTES ====================
@api_router.post("/auth/register", response_model=TokenResponse)
async def register(data: UserCreate):
    existing = await db.users.find_one({"email": data.email.lower()})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": data.email.lower(),
        "password": hash_password(data.password),
        "name": data.name,
        "language": "en",
        "onboarding_completed": False,
        "wheel_of_life_completed": False,
        "wheel_of_life": None,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user_doc)
    
    token = create_token(user_id)
    user_response = UserResponse(
        id=user_id, email=data.email.lower(), name=data.name,
        language="en", onboarding_completed=False, wheel_of_life_completed=False
    )
    return TokenResponse(token=token, user=user_response)

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(data: UserLogin):
    user = await db.users.find_one({"email": data.email.lower()}, {"_id": 0})
    if not user or not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    token = create_token(user["id"])
    user_response = UserResponse(
        id=user["id"], email=user["email"], name=user["name"],
        language=user.get("language", "en"),
        onboarding_completed=user.get("onboarding_completed", False),
        wheel_of_life_completed=user.get("wheel_of_life_completed", False)
    )
    return TokenResponse(token=token, user=user_response)

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(user: dict = Depends(get_current_user)):
    return UserResponse(**user)

@api_router.put("/auth/language")
async def update_language(language: str = Query(...), user: dict = Depends(get_current_user)):
    if language not in ["en", "ar"]:
        raise HTTPException(status_code=400, detail="Invalid language")
    await db.users.update_one({"id": user["id"]}, {"$set": {"language": language}})
    return {"message": "Language updated"}

@api_router.put("/auth/onboarding-complete")
async def complete_onboarding(user: dict = Depends(get_current_user)):
    await db.users.update_one({"id": user["id"]}, {"$set": {"onboarding_completed": True}})
    return {"message": "Onboarding completed"}

# ==================== WHEEL OF LIFE ====================
@api_router.post("/wheel-of-life")
async def save_wheel_of_life(data: WheelOfLifeData, user: dict = Depends(get_current_user)):
    await db.users.update_one(
        {"id": user["id"]},
        {"$set": {"wheel_of_life": data.model_dump(), "wheel_of_life_completed": True}}
    )
    return {"message": "Wheel of life saved"}

@api_router.get("/wheel-of-life")
async def get_wheel_of_life(user: dict = Depends(get_current_user)):
    user_data = await db.users.find_one({"id": user["id"]}, {"_id": 0, "wheel_of_life": 1})
    return user_data.get("wheel_of_life") or {}

# ==================== VISION BOARDS ====================
@api_router.post("/boards")
async def create_board(data: VisionBoardCreate, user: dict = Depends(get_current_user)):
    board_id = str(uuid.uuid4())
    board_doc = {
        "id": board_id,
        "user_id": user["id"],
        "title": data.title,
        "background_type": data.background_type,
        "background_value": data.background_value,
        "elements": data.elements,
        "sounds": data.sounds,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    await db.vision_boards.insert_one(board_doc)
    return {"id": board_id, **data.model_dump()}

@api_router.get("/boards")
async def get_boards(user: dict = Depends(get_current_user)):
    boards = await db.vision_boards.find(
        {"user_id": user["id"]}, {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    return boards

@api_router.get("/boards/{board_id}")
async def get_board(board_id: str, user: dict = Depends(get_current_user)):
    board = await db.vision_boards.find_one(
        {"id": board_id, "user_id": user["id"]}, {"_id": 0}
    )
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")
    return board

@api_router.put("/boards/{board_id}")
async def update_board(board_id: str, data: VisionBoardUpdate, user: dict = Depends(get_current_user)):
    update_data = {k: v for k, v in data.model_dump().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    result = await db.vision_boards.update_one(
        {"id": board_id, "user_id": user["id"]},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Board not found")
    return {"message": "Board updated"}

@api_router.delete("/boards/{board_id}")
async def delete_board(board_id: str, user: dict = Depends(get_current_user)):
    result = await db.vision_boards.delete_one({"id": board_id, "user_id": user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Board not found")
    return {"message": "Board deleted"}

# ==================== FILE UPLOAD ====================
@api_router.post("/upload")
async def upload_file(file: UploadFile = File(...), user: dict = Depends(get_current_user)):
    ext = file.filename.split(".")[-1] if "." in file.filename else "bin"
    file_id = str(uuid.uuid4())
    path = f"{APP_NAME}/uploads/{user['id']}/{file_id}.{ext}"
    
    data = await file.read()
    content_type = file.content_type or "application/octet-stream"
    
    result = put_object(path, data, content_type)
    
    file_doc = {
        "id": file_id,
        "user_id": user["id"],
        "storage_path": result["path"],
        "original_filename": file.filename,
        "content_type": content_type,
        "size": result["size"],
        "is_deleted": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.files.insert_one(file_doc)
    
    return {"id": file_id, "path": result["path"], "filename": file.filename}

@api_router.get("/files/{file_id}")
async def get_file(file_id: str, authorization: str = Header(None), auth: str = Query(None)):
    auth_header = authorization or (f"Bearer {auth}" if auth else None)
    if not auth_header:
        raise HTTPException(status_code=401, detail="Authorization required")
    
    try:
        token = auth_header.replace("Bearer ", "")
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("sub")
    except:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    file_doc = await db.files.find_one(
        {"id": file_id, "is_deleted": False}, {"_id": 0}
    )
    if not file_doc:
        raise HTTPException(status_code=404, detail="File not found")
    
    data, content_type = get_object(file_doc["storage_path"])
    return Response(content=data, media_type=file_doc.get("content_type", content_type))

# ==================== ACTION PLANNERS ====================
@api_router.post("/planners")
async def create_planner(data: ActionPlannerCreate, user: dict = Depends(get_current_user)):
    planner_id = str(uuid.uuid4())
    planner_doc = {
        "id": planner_id,
        "user_id": user["id"],
        **data.model_dump(),
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    await db.action_planners.insert_one(planner_doc)
    return {"id": planner_id, **data.model_dump()}

@api_router.get("/planners")
async def get_planners(user: dict = Depends(get_current_user)):
    planners = await db.action_planners.find(
        {"user_id": user["id"]}, {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    return planners

@api_router.get("/planners/{planner_id}")
async def get_planner(planner_id: str, user: dict = Depends(get_current_user)):
    planner = await db.action_planners.find_one(
        {"id": planner_id, "user_id": user["id"]}, {"_id": 0}
    )
    if not planner:
        raise HTTPException(status_code=404, detail="Planner not found")
    return planner

@api_router.put("/planners/{planner_id}")
async def update_planner(planner_id: str, data: ActionPlannerCreate, user: dict = Depends(get_current_user)):
    update_data = data.model_dump()
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    result = await db.action_planners.update_one(
        {"id": planner_id, "user_id": user["id"]},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Planner not found")
    return {"message": "Planner updated"}

@api_router.delete("/planners/{planner_id}")
async def delete_planner(planner_id: str, user: dict = Depends(get_current_user)):
    result = await db.action_planners.delete_one({"id": planner_id, "user_id": user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Planner not found")
    return {"message": "Planner deleted"}

# ==================== REMINDERS ====================
@api_router.post("/reminders")
async def create_reminder(data: ReminderCreate, user: dict = Depends(get_current_user)):
    reminder_id = str(uuid.uuid4())
    reminder_doc = {
        "id": reminder_id,
        "user_id": user["id"],
        **data.model_dump(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.reminders.insert_one(reminder_doc)
    return {"id": reminder_id, **data.model_dump()}

@api_router.get("/reminders")
async def get_reminders(user: dict = Depends(get_current_user)):
    reminders = await db.reminders.find(
        {"user_id": user["id"]}, {"_id": 0}
    ).to_list(100)
    return reminders

@api_router.put("/reminders/{reminder_id}")
async def update_reminder(reminder_id: str, data: ReminderCreate, user: dict = Depends(get_current_user)):
    result = await db.reminders.update_one(
        {"id": reminder_id, "user_id": user["id"]},
        {"$set": data.model_dump()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Reminder not found")
    return {"message": "Reminder updated"}

@api_router.delete("/reminders/{reminder_id}")
async def delete_reminder(reminder_id: str, user: dict = Depends(get_current_user)):
    result = await db.reminders.delete_one({"id": reminder_id, "user_id": user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Reminder not found")
    return {"message": "Reminder deleted"}

# ==================== AFFIRMATIONS ====================
AFFIRMATIONS = {
    "en": [
        "I am worthy of love and abundance",
        "My mind is calm and peaceful",
        "I attract success effortlessly",
        "I am grateful for all that I have",
        "Every day I grow stronger",
        "I release all negativity",
        "My potential is limitless",
        "I am exactly where I need to be",
        "I trust the journey of my life",
        "I radiate confidence and joy",
        "Abundance flows to me easily",
        "I deserve all the good things life offers",
        "My thoughts create my reality",
        "I am the architect of my destiny",
        "Peace begins with me",
        "I embrace change with open arms",
        "My heart is open to receiving love",
        "I am surrounded by positive energy",
        "Every challenge makes me stronger",
        "I am enough exactly as I am"
    ],
    "ar": [
        "أنا جدير بالحب والوفرة",
        "عقلي هادئ ومسالم",
        "أجذب النجاح بسهولة",
        "أنا ممتن لكل ما لدي",
        "كل يوم أصبح أقوى",
        "أتحرر من كل السلبية",
        "إمكاناتي لا حدود لها",
        "أنا بالضبط حيث يجب أن أكون",
        "أثق في رحلة حياتي",
        "أشع بالثقة والفرح",
        "الوفرة تتدفق إلي بسهولة",
        "أستحق كل الأشياء الجيدة التي تقدمها الحياة",
        "أفكاري تخلق واقعي",
        "أنا مهندس قدري",
        "السلام يبدأ معي",
        "أحتضن التغيير بذراعين مفتوحتين",
        "قلبي مفتوح لتلقي الحب",
        "أنا محاط بالطاقة الإيجابية",
        "كل تحدٍ يجعلني أقوى",
        "أنا كافٍ تمامًا كما أنا"
    ]
}

class CustomAffirmationCreate(BaseModel):
    text_en: str
    text_ar: str

@api_router.get("/affirmations")
async def get_affirmations(language: str = Query("en"), user: dict = Depends(get_current_user)):
    lang = language if language in AFFIRMATIONS else "en"
    preset_affirmations = AFFIRMATIONS[lang]
    
    # Get user's custom affirmations
    custom = await db.custom_affirmations.find(
        {"user_id": user["id"]}, {"_id": 0}
    ).to_list(100)
    
    custom_texts = [aff[f"text_{lang}"] for aff in custom if aff.get(f"text_{lang}")]
    
    return {
        "affirmations": preset_affirmations,
        "custom_affirmations": custom_texts,
        "custom_affirmations_full": custom
    }

@api_router.post("/affirmations/custom")
async def create_custom_affirmation(data: CustomAffirmationCreate, user: dict = Depends(get_current_user)):
    affirmation_id = str(uuid.uuid4())
    affirmation_doc = {
        "id": affirmation_id,
        "user_id": user["id"],
        "text_en": data.text_en,
        "text_ar": data.text_ar,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.custom_affirmations.insert_one(affirmation_doc)
    return {"id": affirmation_id, "text_en": data.text_en, "text_ar": data.text_ar}

@api_router.get("/affirmations/custom")
async def get_custom_affirmations(user: dict = Depends(get_current_user)):
    custom = await db.custom_affirmations.find(
        {"user_id": user["id"]}, {"_id": 0}
    ).to_list(100)
    return {"custom_affirmations": custom}

@api_router.delete("/affirmations/custom/{affirmation_id}")
async def delete_custom_affirmation(affirmation_id: str, user: dict = Depends(get_current_user)):
    result = await db.custom_affirmations.delete_one({"id": affirmation_id, "user_id": user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Affirmation not found")
    return {"message": "Affirmation deleted"}

# ==================== CONTACT ====================
@api_router.post("/contact")
async def send_contact(data: ContactMessage, user: dict = Depends(get_current_user)):
    contact_doc = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "user_email": user["email"],
        "user_name": user["name"],
        "subject": data.subject,
        "message": data.message,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.contact_messages.insert_one(contact_doc)
    return {"message": "Message sent. We'll respond within 24 hours."}

# ==================== SOLFEGGIO FREQUENCIES ====================
SOLFEGGIO_FREQUENCIES = [
    {"frequency": 174, "name": "Pain Relief", "name_ar": "تخفيف الألم", "description": "Relieves pain and stress"},
    {"frequency": 285, "name": "Healing Tissues", "name_ar": "شفاء الأنسجة", "description": "Heals and regenerates tissues"},
    {"frequency": 396, "name": "Liberation", "name_ar": "التحرر", "description": "Liberates from fear and guilt"},
    {"frequency": 417, "name": "Change", "name_ar": "التغيير", "description": "Facilitates change and undoing situations"},
    {"frequency": 528, "name": "Transformation", "name_ar": "التحول", "description": "Transformation and DNA repair"},
    {"frequency": 639, "name": "Connection", "name_ar": "الاتصال", "description": "Enhances relationships and connections"},
    {"frequency": 741, "name": "Awakening", "name_ar": "الصحوة", "description": "Awakens intuition and consciousness"},
    {"frequency": 852, "name": "Intuition", "name_ar": "الحدس", "description": "Returns to spiritual order"},
    {"frequency": 963, "name": "Divine Connection", "name_ar": "الاتصال الإلهي", "description": "Connects to the divine"}
]

@api_router.get("/solfeggio-frequencies")
async def get_solfeggio_frequencies():
    return {"frequencies": SOLFEGGIO_FREQUENCIES}

# ==================== TAKE 5 SESSION STATS ====================
@api_router.post("/sessions/take5")
async def save_take5_session(
    board_id: str = Query(...),
    duration_seconds: int = Query(...),
    flash_count: int = Query(...),
    user: dict = Depends(get_current_user)
):
    session_doc = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "board_id": board_id,
        "session_type": "take5",
        "duration_seconds": duration_seconds,
        "flash_count": flash_count,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.sessions.insert_one(session_doc)
    return {"message": "Session saved"}

@api_router.get("/sessions/stats")
async def get_session_stats(user: dict = Depends(get_current_user)):
    pipeline = [
        {"$match": {"user_id": user["id"]}},
        {"$group": {
            "_id": "$session_type",
            "total_sessions": {"$sum": 1},
            "total_duration": {"$sum": "$duration_seconds"},
            "total_flashes": {"$sum": "$flash_count"}
        }}
    ]
    stats = await db.sessions.aggregate(pipeline).to_list(10)
    return {"stats": stats}

# ==================== ROOT ROUTE ====================
@api_router.get("/")
async def root():
    return {"message": "nc Ritual App API", "version": "1.0.0"}

# Include the router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    try:
        init_storage()
        logger.info("Application started successfully")
    except Exception as e:
        logger.error(f"Startup error: {e}")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
