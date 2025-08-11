from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import pymongo
from pymongo import MongoClient
import os
import uuid
import bcrypt
import jwt
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="RedBus Peru API")

# CORS Configuration
cors_origins = os.getenv("CORS_ORIGINS", "*").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB Connection
mongo_url = os.environ.get("MONGO_URL")
db_name = os.environ.get("DB_NAME", "redbus_peru")
client = MongoClient(mongo_url)
db = client[db_name]

# Security
security = HTTPBearer()
JWT_SECRET = "redbus_secret_key_2024"

# Collections
users_collection = db.users
routes_collection = db.routes
schedules_collection = db.schedules
buses_collection = db.buses
bookings_collection = db.bookings
payments_collection = db.payments

# Pydantic Models
class UserRegister(BaseModel):
    email: str
    password: str
    name: str
    phone: Optional[str] = None

class UserLogin(BaseModel):
    email: str
    password: str

class RouteSearch(BaseModel):
    origin: str
    destination: str
    date: str
    passengers: int = 1

class PassengerInfo(BaseModel):
    name: str
    last_name: str
    document_type: str
    document_number: str
    gender: str
    birth_date: str
    email: str
    phone: str

class BookingRequest(BaseModel):
    schedule_id: str
    bus_id: str
    selected_seats: List[str]
    passenger_info: PassengerInfo
    total_amount: float

class RouteCreate(BaseModel):
    origin: str
    destination: str
    distance: int
    duration: str

class ScheduleCreate(BaseModel):
    route_id: str
    bus_id: str
    departure_time: str
    arrival_time: str
    price: float
    date: str
    service_type: str = "EXPRESS"

class BusCreate(BaseModel):
    bus_number: str
    company: str
    total_seats: int
    amenities: List[str]
    seat_layout: List[List[str]]

# Utility Functions
def clean_mongo_doc(doc):
    """Remove MongoDB _id field from document"""
    if doc and "_id" in doc:
        doc.pop("_id")
    return doc

def clean_mongo_docs(docs):
    """Remove MongoDB _id field from list of documents"""
    return [clean_mongo_doc(doc) for doc in docs]

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_data: dict) -> str:
    payload = {
        "user_id": user_data["id"],
        "email": user_data["email"],
        "role": user_data.get("role", "user"),
        "exp": datetime.utcnow() + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        user = users_collection.find_one({"id": payload["user_id"]})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        # Remove _id from user object
        user = {k: v for k, v in user.items() if k != "_id"}
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

def get_admin_user(current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

# Initialize Data
def initialize_data():
    # Create admin user
    admin_exists = users_collection.find_one({"email": "admin@redbus.com"})
    if not admin_exists:
        admin_user = {
            "id": str(uuid.uuid4()),
            "email": "admin@redbus.com",
            "password": hash_password("admin123"),
            "name": "Administrador",
            "role": "admin",
            "created_at": datetime.utcnow().isoformat()
        }
        users_collection.insert_one(admin_user)

    # Departamentos del Perú
    peru_departments = [
        "Lima", "Cusco", "Arequipa", "Trujillo", "Chiclayo", "Piura", "Iquitos", 
        "Huancayo", "Pucallpa", "Tacna", "Ica", "Cajamarca", "Ayacucho", 
        "Huaraz", "Puno", "Tumbes", "Chimbote", "Sullana"
    ]

    # Create routes if they don't exist
    if routes_collection.count_documents({}) == 0:
        routes = []
        for i, origin in enumerate(peru_departments):
            for j, destination in enumerate(peru_departments):
                if i != j:
                    route = {
                        "id": str(uuid.uuid4()),
                        "origin": origin,
                        "destination": destination,
                        "distance": abs(i - j) * 100 + 200,  # Simulated distance
                        "duration": f"{abs(i - j) * 2 + 3}h {abs(i - j) * 15}m"
                    }
                    routes.append(route)
        routes_collection.insert_many(routes)

    # Create buses if they don't exist
    if buses_collection.count_documents({}) == 0:
        seat_layout = [
            ["1A", "1B", "", "1C", "1D"],
            ["2A", "2B", "", "2C", "2D"],
            ["3A", "3B", "", "3C", "3D"],
            ["4A", "4B", "", "4C", "4D"],
            ["5A", "5B", "", "5C", "5D"],
            ["6A", "6B", "", "6C", "6D"],
            ["7A", "7B", "", "7C", "7D"],
            ["8A", "8B", "", "8C", "8D"],
            ["9A", "9B", "", "9C", "9D"],
            ["10A", "10B", "", "10C", "10D"]
        ]
        
        buses = [
            {
                "id": str(uuid.uuid4()),
                "bus_number": "PERU-001",
                "company": "PeruBus",
                "total_seats": 40,
                "amenities": ["WiFi", "TV", "Reclining Seats", "AC"],
                "seat_layout": seat_layout,
                "service_type": "EXPRESS"
            },
            {
                "id": str(uuid.uuid4()),
                "bus_number": "PERU-002",
                "company": "PeruBus",
                "total_seats": 40,
                "amenities": ["WiFi", "TV", "Personal TV", "AC", "Toilet"],
                "seat_layout": seat_layout,
                "service_type": "VIP"
            }
        ]
        buses_collection.insert_many(buses)

    # Create schedules for the next 30 days
    if schedules_collection.count_documents({}) == 0:
        buses = list(buses_collection.find())
        routes = list(routes_collection.find())
        schedules = []
        
        for day in range(30):
            date = (datetime.now() + timedelta(days=day)).strftime("%Y-%m-%d")
            for route in routes[:20]:  # Limit to first 20 routes for demo
                for bus in buses:
                    for hour in [6, 10, 17, 22]:  # Different departure times
                        departure_time = f"{hour:02d}:30"
                        arrival_hour = hour + int(route["duration"].split("h")[0])
                        if arrival_hour >= 24:
                            arrival_hour -= 24
                        arrival_time = f"{arrival_hour:02d}:30"
                        
                        base_price = 40 if bus["service_type"] == "EXPRESS" else 60
                        discount = 0.8 if day > 15 else 1.0  # 20% discount for advance bookings
                        
                        schedule = {
                            "id": str(uuid.uuid4()),
                            "route_id": route["id"],
                            "bus_id": bus["id"],
                            "departure_time": departure_time,
                            "arrival_time": arrival_time,
                            "price": base_price * discount,
                            "date": date,
                            "service_type": bus["service_type"],
                            "available_seats": bus["total_seats"],
                            "booked_seats": []
                        }
                        schedules.append(schedule)
        
        schedules_collection.insert_many(schedules)

initialize_data()

# Auth Routes
@app.post("/api/auth/register")
async def register(user: UserRegister):
    # Check if user exists
    existing_user = users_collection.find_one({"email": user.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create new user
    new_user = {
        "id": str(uuid.uuid4()),
        "email": user.email,
        "password": hash_password(user.password),
        "name": user.name,
        "phone": user.phone,
        "role": "user",
        "created_at": datetime.utcnow().isoformat()
    }
    
    users_collection.insert_one(new_user)
    
    # Remove password and _id from response
    user_data = {k: v for k, v in new_user.items() if k not in ["password", "_id"]}
    token = create_token(user_data)
    
    return {"user": user_data, "token": token}

@app.post("/api/auth/login")
async def login(credentials: UserLogin):
    user = users_collection.find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    user_data = {k: v for k, v in user.items() if k not in ["password", "_id"]}
    token = create_token(user_data)
    
    return {"user": user_data, "token": token}

# Route Search
@app.post("/api/routes/search")
async def search_routes(search: RouteSearch):
    # Find route
    route = routes_collection.find_one({
        "origin": search.origin,
        "destination": search.destination
    })
    
    if not route:
        return {"schedules": []}
    
    route = clean_mongo_doc(route)
    
    # Find schedules
    schedules = list(schedules_collection.find({
        "route_id": route["id"],
        "date": search.date
    }))
    
    schedules = clean_mongo_docs(schedules)
    
    # Enrich with route and bus data
    enriched_schedules = []
    for schedule in schedules:
        bus = buses_collection.find_one({"id": schedule["bus_id"]})
        bus = clean_mongo_doc(bus)
        schedule_data = {
            "id": schedule["id"],
            "route": route,
            "bus": bus,
            "departure_time": schedule["departure_time"],
            "arrival_time": schedule["arrival_time"],
            "price": schedule["price"],
            "date": schedule["date"],
            "service_type": schedule["service_type"],
            "available_seats": schedule["available_seats"],
            "duration": route["duration"]
        }
        enriched_schedules.append(schedule_data)
    
    return {"schedules": enriched_schedules}

@app.get("/api/departments")
async def get_departments():
    departments = [
        "Lima", "Cusco", "Arequipa", "Trujillo", "Chiclayo", "Piura", "Iquitos", 
        "Huancayo", "Pucallpa", "Tacna", "Ica", "Cajamarca", "Ayacucho", 
        "Huaraz", "Puno", "Tumbes", "Chimbote", "Sullana"
    ]
    return {"departments": departments}

# Seat Selection
@app.get("/api/schedules/{schedule_id}/seats")
async def get_seats(schedule_id: str):
    schedule = schedules_collection.find_one({"id": schedule_id})
    if not schedule:
        raise HTTPException(status_code=404, detail="Schedule not found")
    
    schedule = clean_mongo_doc(schedule)
    
    bus = buses_collection.find_one({"id": schedule["bus_id"]})
    if not bus:
        raise HTTPException(status_code=404, detail="Bus not found")
    
    bus = clean_mongo_doc(bus)
    
    return {
        "seat_layout": bus["seat_layout"],
        "booked_seats": schedule.get("booked_seats", []),
        "total_seats": bus["total_seats"]
    }

# Booking
@app.post("/api/bookings")
async def create_booking(booking: BookingRequest, current_user: dict = Depends(get_current_user)):
    # Verify schedule exists and seats are available
    schedule = schedules_collection.find_one({"id": booking.schedule_id})
    if not schedule:
        raise HTTPException(status_code=404, detail="Schedule not found")
    
    schedule = clean_mongo_doc(schedule)
    
    # Check seat availability
    booked_seats = schedule.get("booked_seats", [])
    for seat in booking.selected_seats:
        if seat in booked_seats:
            raise HTTPException(status_code=400, detail=f"Seat {seat} is already booked")
    
    # Create booking
    booking_data = {
        "id": str(uuid.uuid4()),
        "user_id": current_user["id"],
        "schedule_id": booking.schedule_id,
        "bus_id": booking.bus_id,
        "selected_seats": booking.selected_seats,
        "passenger_info": booking.passenger_info.dict(),
        "total_amount": booking.total_amount,
        "status": "confirmed",
        "created_at": datetime.utcnow().isoformat()
    }
    
    bookings_collection.insert_one(booking_data)
    
    # Update schedule with booked seats
    schedules_collection.update_one(
        {"id": booking.schedule_id},
        {
            "$push": {"booked_seats": {"$each": booking.selected_seats}},
            "$inc": {"available_seats": -len(booking.selected_seats)}
        }
    )
    
    # Create payment record (simulated)
    payment_data = {
        "id": str(uuid.uuid4()),
        "booking_id": booking_data["id"],
        "amount": booking.total_amount,
        "status": "completed",
        "payment_method": "simulated",
        "created_at": datetime.utcnow().isoformat()
    }
    payments_collection.insert_one(payment_data)
    
    # Clean the response data
    booking_data = clean_mongo_doc(booking_data)
    payment_data = clean_mongo_doc(payment_data)
    
    return {"booking": booking_data, "payment": payment_data}

# User Bookings
@app.get("/api/bookings/my")
async def get_my_bookings(current_user: dict = Depends(get_current_user)):
    bookings = list(bookings_collection.find({"user_id": current_user["id"]}))
    bookings = clean_mongo_docs(bookings)
    
    # Enrich with schedule and route data
    enriched_bookings = []
    for booking in bookings:
        schedule = schedules_collection.find_one({"id": booking["schedule_id"]})
        if schedule:
            schedule = clean_mongo_doc(schedule)
            route = routes_collection.find_one({"id": schedule["route_id"]})
            route = clean_mongo_doc(route)
            bus = buses_collection.find_one({"id": schedule["bus_id"]})
            bus = clean_mongo_doc(bus)
            booking["schedule"] = schedule
            booking["route"] = route
            booking["bus"] = bus
        enriched_bookings.append(booking)
    
    return {"bookings": enriched_bookings}

# Admin Routes
@app.get("/api/admin/stats")
async def get_admin_stats(admin_user: dict = Depends(get_admin_user)):
    total_users = users_collection.count_documents({"role": "user"})
    total_bookings = bookings_collection.count_documents({})
    total_revenue = sum([booking.get("total_amount", 0) for booking in bookings_collection.find()])
    
    return {
        "total_users": total_users,
        "total_bookings": total_bookings,
        "total_revenue": total_revenue,
        "total_routes": routes_collection.count_documents({}),
        "total_buses": buses_collection.count_documents({})
    }

@app.get("/api/admin/bookings")
async def get_all_bookings(admin_user: dict = Depends(get_admin_user)):
    bookings = list(bookings_collection.find())
    bookings = clean_mongo_docs(bookings)
    
    # Enrich with user, schedule and route data
    enriched_bookings = []
    for booking in bookings:
        user = users_collection.find_one({"id": booking["user_id"]})
        user = clean_mongo_doc(user)
        schedule = schedules_collection.find_one({"id": booking["schedule_id"]})
        if schedule:
            schedule = clean_mongo_doc(schedule)
            route = routes_collection.find_one({"id": schedule["route_id"]})
            route = clean_mongo_doc(route)
            bus = buses_collection.find_one({"id": schedule["bus_id"]})
            bus = clean_mongo_doc(bus)
            booking["user"] = user
            booking["schedule"] = schedule
            booking["route"] = route
            booking["bus"] = bus
        enriched_bookings.append(booking)
    
    return {"bookings": enriched_bookings}

@app.get("/api/admin/schedules")
async def get_all_schedules(admin_user: dict = Depends(get_admin_user)):
    schedules = list(schedules_collection.find())
    
    # Enrich with route and bus data
    enriched_schedules = []
    for schedule in schedules:
        route = routes_collection.find_one({"id": schedule["route_id"]})
        bus = buses_collection.find_one({"id": schedule["bus_id"]})
        schedule["route"] = route
        schedule["bus"] = bus
        enriched_schedules.append(schedule)
    
    return {"schedules": enriched_schedules}

@app.post("/api/admin/schedules")
async def create_schedule(schedule: ScheduleCreate, admin_user: dict = Depends(get_admin_user)):
    bus = buses_collection.find_one({"id": schedule.bus_id})
    if not bus:
        raise HTTPException(status_code=404, detail="Bus not found")
    
    new_schedule = {
        "id": str(uuid.uuid4()),
        "route_id": schedule.route_id,
        "bus_id": schedule.bus_id,
        "departure_time": schedule.departure_time,
        "arrival_time": schedule.arrival_time,
        "price": schedule.price,
        "date": schedule.date,
        "service_type": schedule.service_type,
        "available_seats": bus["total_seats"],
        "booked_seats": []
    }
    
    schedules_collection.insert_one(new_schedule)
    return {"schedule": new_schedule}

@app.put("/api/admin/schedules/{schedule_id}")
async def update_schedule(schedule_id: str, schedule: ScheduleCreate, admin_user: dict = Depends(get_admin_user)):
    existing_schedule = schedules_collection.find_one({"id": schedule_id})
    if not existing_schedule:
        raise HTTPException(status_code=404, detail="Schedule not found")
    
    update_data = {
        "route_id": schedule.route_id,
        "bus_id": schedule.bus_id,
        "departure_time": schedule.departure_time,
        "arrival_time": schedule.arrival_time,
        "price": schedule.price,
        "date": schedule.date,
        "service_type": schedule.service_type
    }
    
    schedules_collection.update_one({"id": schedule_id}, {"$set": update_data})
    return {"message": "Schedule updated successfully"}

@app.delete("/api/admin/schedules/{schedule_id}")
async def delete_schedule(schedule_id: str, admin_user: dict = Depends(get_admin_user)):
    result = schedules_collection.delete_one({"id": schedule_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Schedule not found")
    return {"message": "Schedule deleted successfully"}

# Routes management
@app.get("/api/admin/routes")
async def get_all_routes(admin_user: dict = Depends(get_admin_user)):
    routes = list(routes_collection.find())
    return {"routes": routes}

@app.post("/api/admin/routes")
async def create_route(route: RouteCreate, admin_user: dict = Depends(get_admin_user)):
    new_route = {
        "id": str(uuid.uuid4()),
        "origin": route.origin,
        "destination": route.destination,
        "distance": route.distance,
        "duration": route.duration
    }
    
    routes_collection.insert_one(new_route)
    return {"route": new_route}

# Buses management
@app.get("/api/admin/buses")
async def get_all_buses(admin_user: dict = Depends(get_admin_user)):
    buses = list(buses_collection.find())
    return {"buses": buses}

@app.post("/api/admin/buses")
async def create_bus(bus: BusCreate, admin_user: dict = Depends(get_admin_user)):
    new_bus = {
        "id": str(uuid.uuid4()),
        "bus_number": bus.bus_number,
        "company": bus.company,
        "total_seats": bus.total_seats,
        "amenities": bus.amenities,
        "seat_layout": bus.seat_layout,
        "service_type": "EXPRESS"
    }
    
    buses_collection.insert_one(new_bus)
    return {"bus": new_bus}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)