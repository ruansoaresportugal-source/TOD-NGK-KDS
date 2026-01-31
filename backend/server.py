from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List, Dict
from datetime import datetime, timezone
from bson import ObjectId
import os
from dotenv import load_dotenv
from pymongo import MongoClient
from emergentintegrations.llm.chat import LlmChat, UserMessage
from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest
import asyncio

load_dotenv()

app = FastAPI(title="Table Order Direct API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection
client = MongoClient(os.environ.get("MONGO_URL"))
db = client[os.environ.get("DB_NAME", "restaurant_db")]

# Collections
tables_col = db["tables"]
categories_col = db["categories"]
menu_items_col = db["menu_items"]
orders_col = db["orders"]
reviews_col = db["reviews"]
settings_col = db["settings"]
devices_col = db["devices"]
guest_intake_col = db["guest_intake"]
waiters_col = db["waiters"]
scheduled_restarts_col = db["scheduled_restarts"]
payment_transactions_col = db["payment_transactions"]
item_reviews_col = db["item_reviews"]
bill_splits_col = db["bill_splits"]

# Pydantic Models
class TableCreate(BaseModel):
    tableNumber: int
    name: Optional[str] = None
    seats: Optional[int] = 4
    shape: Optional[str] = "square"

class TableUpdate(BaseModel):
    name: Optional[str] = None
    seats: Optional[int] = None
    shape: Optional[str] = None
    isActive: Optional[bool] = None

class RegisterTableRequest(BaseModel):
    tableNumber: int
    deviceId: str
    name: Optional[str] = None
    seats: Optional[int] = 4

class CategoryCreate(BaseModel):
    name: str
    slug: str
    image: Optional[str] = None

class MenuItemCreate(BaseModel):
    categoryId: str
    name: str
    description: str
    price: float
    image: str
    allergens: Optional[str] = None
    prepTime: Optional[int] = 15
    available: Optional[bool] = True

class MenuItemUpdate(BaseModel):
    categoryId: Optional[str] = None
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    image: Optional[str] = None
    allergens: Optional[str] = None
    prepTime: Optional[int] = None
    available: Optional[bool] = None

class OrderItemRequest(BaseModel):
    menuItemId: str
    quantity: int
    notes: Optional[str] = None

class OrderCreate(BaseModel):
    tableNumber: int
    paymentPreference: Optional[str] = None
    items: List[OrderItemRequest]

class OrderStatusUpdate(BaseModel):
    status: str

class ReviewCreate(BaseModel):
    menuItemId: str
    rating: int
    comment: Optional[str] = None

class SettingUpdate(BaseModel):
    key: str
    value: str

class DeviceCreate(BaseModel):
    deviceId: str
    deviceType: str
    tableNumber: Optional[int] = None
    name: Optional[str] = None

class DeviceUpdate(BaseModel):
    deviceType: Optional[str] = None
    tableNumber: Optional[int] = None
    name: Optional[str] = None
    isActive: Optional[bool] = None

class GuestIntakeCreate(BaseModel):
    tableNumber: int
    partySize: Optional[int] = 2
    allergies: Optional[str] = None
    preferences: Optional[str] = None
    specialOccasion: Optional[str] = None

class AdminLogin(BaseModel):
    password: str

class AIChatRequest(BaseModel):
    message: str
    tableNumber: Optional[int] = None

class PaymentRequest(BaseModel):
    paymentMethod: str

# ========== NEW MODELS FOR ENHANCED FEATURES ==========

class WaiterCreate(BaseModel):
    name: str
    pin: str
    isActive: Optional[bool] = True

class WaiterUpdate(BaseModel):
    name: Optional[str] = None
    pin: Optional[str] = None
    isActive: Optional[bool] = None

class ScheduledRestartCreate(BaseModel):
    scheduledTime: str  # ISO format datetime
    deviceTypes: Optional[List[str]] = None  # ['kds', 'cashier', 'tables'] or empty for all

class BillSplitRequest(BaseModel):
    orderId: str
    splitType: str  # 'equal' or 'by_item'
    numberOfPeople: int
    assignments: Optional[List[Dict]] = None  # For by_item: [{"itemIndex": 0, "personIndex": 1}, ...]

class PartialPaymentRequest(BaseModel):
    orderId: str
    payments: List[Dict]  # [{"method": "card", "amount": 25.50}, {"method": "cash", "amount": 10.00}]

class ItemReviewCreate(BaseModel):
    orderId: str
    menuItemId: str
    rating: int  # 1-5
    comment: Optional[str] = None

class StripeTerminalPaymentRequest(BaseModel):
    tableNumber: int
    amount: float

class CheckPaymentStatusRequest(BaseModel):
    sessionId: str

# Helper function to convert MongoDB document
def serialize_doc(doc):
    if doc is None:
        return None
    doc["id"] = str(doc.pop("_id"))
    return doc

def serialize_list(docs):
    return [serialize_doc(doc) for doc in docs]

# ============ TABLE ROUTES ============
@app.get("/api/tables")
async def get_tables():
    tables = list(tables_col.find({"isActive": True}))
    return serialize_list(tables)

@app.post("/api/tables")
async def create_table(data: TableCreate):
    existing = tables_col.find_one({"tableNumber": data.tableNumber})
    if existing:
        raise HTTPException(status_code=400, detail="Mesa já existe")
    
    table = {
        "tableNumber": data.tableNumber,
        "name": data.name or f"Mesa {data.tableNumber}",
        "seats": data.seats,
        "shape": data.shape,
        "deviceId": None,
        "isActive": True
    }
    result = tables_col.insert_one(table)
    table["id"] = str(result.inserted_id)
    if "_id" in table:
        del table["_id"]
    return table

@app.patch("/api/tables/{tableNumber}")
async def update_table(tableNumber: int, data: TableUpdate):
    update_data = {k: v for k, v in data.dict().items() if v is not None}
    result = tables_col.find_one_and_update(
        {"tableNumber": tableNumber},
        {"$set": update_data},
        return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Mesa não encontrada")
    return serialize_doc(result)

@app.delete("/api/tables/{tableNumber}")
async def delete_table(tableNumber: int):
    tables_col.delete_one({"tableNumber": tableNumber})
    return {"message": "Mesa removida com sucesso"}

@app.post("/api/tables/register")
async def register_table(data: RegisterTableRequest):
    existing = tables_col.find_one({"tableNumber": data.tableNumber})
    if existing:
        result = tables_col.find_one_and_update(
            {"tableNumber": data.tableNumber},
            {"$set": {"deviceId": data.deviceId, "name": data.name, "seats": data.seats}},
            return_document=True
        )
        return serialize_doc(result)
    
    table = {
        "tableNumber": data.tableNumber,
        "deviceId": data.deviceId,
        "name": data.name or f"Mesa {data.tableNumber}",
        "seats": data.seats,
        "shape": "square",
        "isActive": True
    }
    result = tables_col.insert_one(table)
    table["id"] = str(result.inserted_id)
    return table

@app.get("/api/tables/device/{deviceId}")
async def get_table_by_device(deviceId: str):
    table = tables_col.find_one({"deviceId": deviceId})
    if not table:
        raise HTTPException(status_code=404, detail="Tablet não registrado")
    return serialize_doc(table)

# ============ MENU ROUTES ============
@app.get("/api/menu")
async def get_menu():
    categories = list(categories_col.find())
    result = []
    for cat in categories:
        cat_id = str(cat["_id"])
        items = list(menu_items_col.find({"categoryId": cat_id, "available": True}))
        result.append({
            "id": cat_id,
            "name": cat["name"],
            "slug": cat["slug"],
            "image": cat.get("image"),
            "items": serialize_list(items)
        })
    return result

# ============ CATEGORY ADMIN ROUTES ============
@app.post("/api/admin/menu/categories")
async def create_category(data: CategoryCreate):
    cat = data.dict()
    result = categories_col.insert_one(cat)
    cat["id"] = str(result.inserted_id)
    return cat

@app.patch("/api/admin/menu/categories/{id}")
async def update_category(id: str, data: CategoryCreate):
    update_data = {k: v for k, v in data.dict().items() if v is not None}
    result = categories_col.find_one_and_update(
        {"_id": ObjectId(id)},
        {"$set": update_data},
        return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Categoria não encontrada")
    return serialize_doc(result)

@app.delete("/api/admin/menu/categories/{id}")
async def delete_category(id: str):
    categories_col.delete_one({"_id": ObjectId(id)})
    return {"message": "Categoria removida com sucesso"}

# ============ MENU ITEM ADMIN ROUTES ============
@app.post("/api/admin/menu/items")
async def create_menu_item(data: MenuItemCreate):
    item = data.dict()
    result = menu_items_col.insert_one(item)
    item["id"] = str(result.inserted_id)
    return item

@app.patch("/api/admin/menu/items/{id}")
async def update_menu_item(id: str, data: MenuItemUpdate):
    update_data = {k: v for k, v in data.dict().items() if v is not None}
    result = menu_items_col.find_one_and_update(
        {"_id": ObjectId(id)},
        {"$set": update_data},
        return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Item não encontrado")
    return serialize_doc(result)

@app.delete("/api/admin/menu/items/{id}")
async def delete_menu_item(id: str):
    menu_items_col.delete_one({"_id": ObjectId(id)})
    return {"message": "Item removido com sucesso"}

# ============ ORDER ROUTES ============
@app.get("/api/orders")
async def get_orders(status: Optional[str] = None):
    query = {}
    if status:
        query["status"] = status
    orders = list(orders_col.find(query).sort("createdAt", -1))
    
    result = []
    for order in orders:
        order_items = []
        for item in order.get("items", []):
            menu_item = menu_items_col.find_one({"_id": ObjectId(item["menuItemId"])})
            if menu_item:
                order_items.append({
                    **item,
                    "menuItem": serialize_doc(menu_item)
                })
        order["items"] = order_items
        result.append(serialize_doc(order))
    return result

@app.get("/api/orders/table/{tableNumber}")
async def get_orders_by_table(tableNumber: int):
    orders = list(orders_col.find({"tableNumber": tableNumber}).sort("createdAt", -1))
    
    result = []
    for order in orders:
        order_items = []
        for item in order.get("items", []):
            menu_item = menu_items_col.find_one({"_id": ObjectId(item["menuItemId"])})
            if menu_item:
                order_items.append({
                    **item,
                    "menuItem": serialize_doc(menu_item)
                })
        order["items"] = order_items
        result.append(serialize_doc(order))
    return result

@app.post("/api/orders")
async def create_order(data: OrderCreate):
    total_amount = 0
    items_data = []
    
    for item in data.items:
        menu_item = menu_items_col.find_one({"_id": ObjectId(item.menuItemId)})
        if not menu_item:
            raise HTTPException(status_code=400, detail=f"Item {item.menuItemId} não encontrado")
        
        price = float(menu_item["price"])
        total_amount += price * item.quantity
        items_data.append({
            "menuItemId": item.menuItemId,
            "quantity": item.quantity,
            "priceAtTime": price,
            "notes": item.notes
        })
    
    order = {
        "tableNumber": data.tableNumber,
        "status": "pending",
        "totalAmount": round(total_amount, 2),
        "paymentPreference": data.paymentPreference,
        "items": items_data,
        "createdAt": datetime.now(timezone.utc)
    }
    
    result = orders_col.insert_one(order)
    order["id"] = str(result.inserted_id)
    if "_id" in order:
        del order["_id"]
    return order

@app.patch("/api/orders/{id}/status")
async def update_order_status(id: str, data: OrderStatusUpdate):
    result = orders_col.find_one_and_update(
        {"_id": ObjectId(id)},
        {"$set": {"status": data.status}},
        return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Pedido não encontrado")
    return serialize_doc(result)

# ============ REVIEW ROUTES ============
@app.get("/api/reviews")
async def get_reviews():
    reviews = list(reviews_col.find().sort("createdAt", -1))
    return serialize_list(reviews)

@app.post("/api/reviews")
async def create_review(data: ReviewCreate):
    review = {
        "menuItemId": data.menuItemId,
        "rating": data.rating,
        "comment": data.comment,
        "createdAt": datetime.now(timezone.utc)
    }
    result = reviews_col.insert_one(review)
    review["id"] = str(result.inserted_id)
    return review

# ============ CASHIER ROUTES ============
@app.get("/api/cashier/tables")
async def get_table_statuses():
    tables = list(tables_col.find({"isActive": True}))
    result = []
    
    for table in tables:
        table_num = table["tableNumber"]
        unpaid_orders = list(orders_col.find({
            "tableNumber": table_num,
            "status": {"$ne": "paid"}
        }).sort("createdAt", -1))
        
        total_pending = sum(float(o.get("totalAmount", 0)) for o in unpaid_orders)
        current_order = None
        
        if unpaid_orders:
            order = unpaid_orders[0]
            order_items = []
            for item in order.get("items", []):
                menu_item = menu_items_col.find_one({"_id": ObjectId(item["menuItemId"])})
                if menu_item:
                    order_items.append({
                        **item,
                        "menuItem": serialize_doc(menu_item)
                    })
            order["items"] = order_items
            current_order = serialize_doc(order)
        
        result.append({
            **serialize_doc(table),
            "currentOrder": current_order,
            "totalPending": round(total_pending, 2)
        })
    
    return result

@app.get("/api/cashier/tables/{tableNumber}/details")
async def get_table_details(tableNumber: int):
    order = orders_col.find_one({
        "tableNumber": tableNumber,
        "status": {"$ne": "paid"}
    })
    
    if not order:
        return {"order": None, "items": []}
    
    items = []
    for item in order.get("items", []):
        menu_item = menu_items_col.find_one({"_id": ObjectId(item["menuItemId"])})
        if menu_item:
            items.append({
                **item,
                "menuItem": serialize_doc(menu_item)
            })
    
    return {"order": serialize_doc(order), "items": items}

@app.post("/api/cashier/tables/{tableNumber}/pay")
async def mark_table_paid(tableNumber: int, data: PaymentRequest):
    orders = list(orders_col.find({
        "tableNumber": tableNumber,
        "status": {"$in": ["delivered", "ready"]}
    }))
    
    if not orders:
        raise HTTPException(status_code=400, detail="Nenhum pedido pendente de pagamento")
    
    for order in orders:
        orders_col.update_one(
            {"_id": order["_id"]},
            {"$set": {"status": "paid"}}
        )
    
    return {"message": f"Pagamento da Mesa {tableNumber} registrado com sucesso"}

# ============ ADMIN ROUTES ============
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "admin123")

@app.post("/api/admin/login")
async def admin_login(data: AdminLogin):
    if data.password == ADMIN_PASSWORD:
        return {"success": True, "token": "admin-session"}
    raise HTTPException(status_code=401, detail="Senha incorreta")

@app.post("/api/admin/seed")
async def seed_database():
    # Check if already seeded
    if categories_col.count_documents({}) > 0:
        return {"message": "Database already seeded"}
    
    # Create tables
    tables_data = [
        {"tableNumber": 1, "name": "Mesa 1", "seats": 2, "shape": "square", "isActive": True},
        {"tableNumber": 2, "name": "Mesa 2", "seats": 4, "shape": "square", "isActive": True},
        {"tableNumber": 3, "name": "Mesa 3", "seats": 4, "shape": "round", "isActive": True},
        {"tableNumber": 4, "name": "Mesa 4", "seats": 6, "shape": "rectangular", "isActive": True},
        {"tableNumber": 5, "name": "Mesa Janela", "seats": 2, "shape": "square", "isActive": True},
        {"tableNumber": 6, "name": "Mesa VIP", "seats": 8, "shape": "rectangular", "isActive": True},
    ]
    tables_col.insert_many(tables_data)
    
    # Create categories
    categories_data = [
        {"name": "Entradas", "slug": "starters", "image": "https://images.unsplash.com/photo-1541529086526-db283c563270?w=800&q=80"},
        {"name": "Pratos Principais", "slug": "mains", "image": "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80"},
        {"name": "Bebidas", "slug": "drinks", "image": "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=800&q=80"},
        {"name": "Sobremesas", "slug": "desserts", "image": "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=800&q=80"},
    ]
    cat_result = categories_col.insert_many(categories_data)
    cat_ids = [str(id) for id in cat_result.inserted_ids]
    
    # Create menu items
    menu_items_data = [
        {"categoryId": cat_ids[0], "name": "Bruschetta Clássica", "description": "Tomates frescos, manjericão e alho sobre pão italiano tostado.", "price": 24.90, "image": "https://images.unsplash.com/photo-1572695157363-bc31c5dd9366?w=800&q=80", "allergens": "glúten", "prepTime": 10, "available": True},
        {"categoryId": cat_ids[0], "name": "Dadinhos de Tapioca", "description": "Cubos crocantes de tapioca com queijo coalho, acompanha geleia de pimenta.", "price": 28.00, "image": "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800&q=80", "allergens": "lactose", "prepTime": 15, "available": True},
        {"categoryId": cat_ids[1], "name": "Risoto de Camarão", "description": "Arroz arbóreo cremoso com camarões rosa, limão siciliano e parmesão.", "price": 68.90, "image": "https://images.unsplash.com/photo-1595295333158-4742f28fbd85?w=800&q=80", "allergens": "lactose, frutos do mar", "prepTime": 25, "available": True},
        {"categoryId": cat_ids[1], "name": "Filé Mignon ao Poivre", "description": "Medalhão de filé mignon grelhado com molho de pimenta verde e batatas rústicas.", "price": 72.50, "image": "https://images.unsplash.com/photo-1600891964092-4316c288032e?w=800&q=80", "allergens": None, "prepTime": 30, "available": True},
        {"categoryId": cat_ids[1], "name": "Salmão Grelhado", "description": "Filé de salmão com crosta de ervas, acompanhado de purê de mandioquinha.", "price": 64.00, "image": "https://images.unsplash.com/photo-1467003909585-2f8a7270028d?w=800&q=80", "allergens": "peixe", "prepTime": 20, "available": True},
        {"categoryId": cat_ids[2], "name": "Caipirinha de Limão", "description": "A clássica brasileira: cachaça, limão taiti, açúcar e gelo.", "price": 18.00, "image": "https://images.unsplash.com/photo-1584225064785-c62a8b43d148?w=800&q=80", "allergens": None, "prepTime": 5, "available": True},
        {"categoryId": cat_ids[2], "name": "Suco Natural de Laranja", "description": "Suco espremido na hora, sem açúcar adicionado.", "price": 12.00, "image": "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=800&q=80", "allergens": None, "prepTime": 5, "available": True},
        {"categoryId": cat_ids[2], "name": "Refrigerante Lata", "description": "Coca-cola, Guaraná ou Sprite (350ml).", "price": 8.00, "image": "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=800&q=80", "allergens": None, "prepTime": 1, "available": True},
        {"categoryId": cat_ids[3], "name": "Petit Gâteau", "description": "Bolinho de chocolate quente com recheio cremoso e sorvete de baunilha.", "price": 26.00, "image": "https://images.unsplash.com/photo-1624353365286-3f66f32aef51?w=800&q=80", "allergens": "glúten, lactose, ovos", "prepTime": 15, "available": True},
        {"categoryId": cat_ids[3], "name": "Pudim de Leite", "description": "Pudim clássico sem furinhos com calda de caramelo.", "price": 18.00, "image": "https://images.unsplash.com/photo-1517093602195-b40af9688b46?w=800&q=80", "allergens": "lactose, ovos", "prepTime": 5, "available": True},
    ]
    menu_items_col.insert_many(menu_items_data)
    
    return {"message": "Database seeded successfully"}

# ============ SETTINGS ROUTES ============
@app.get("/api/settings")
async def get_settings():
    settings = list(settings_col.find())
    return serialize_list(settings)

@app.post("/api/settings")
async def update_setting(data: SettingUpdate):
    result = settings_col.find_one_and_update(
        {"key": data.key},
        {"$set": {"value": data.value, "updatedAt": datetime.now(timezone.utc)}},
        upsert=True,
        return_document=True
    )
    return serialize_doc(result)

@app.post("/api/settings/bulk")
async def update_settings_bulk(data: List[SettingUpdate]):
    results = []
    for item in data:
        result = settings_col.find_one_and_update(
            {"key": item.key},
            {"$set": {"value": item.value, "updatedAt": datetime.now(timezone.utc)}},
            upsert=True,
            return_document=True
        )
        results.append(serialize_doc(result))
    return results

# ============ DEVICE ROUTES ============
@app.get("/api/devices")
async def get_devices():
    devices = list(devices_col.find())
    return serialize_list(devices)

@app.get("/api/devices/{deviceId}")
async def get_device(deviceId: str):
    device = devices_col.find_one({"deviceId": deviceId})
    if not device:
        raise HTTPException(status_code=404, detail="Dispositivo não encontrado")
    return serialize_doc(device)

@app.post("/api/devices")
async def create_device(data: DeviceCreate):
    device = {
        "deviceId": data.deviceId,
        "deviceType": data.deviceType,
        "tableNumber": data.tableNumber,
        "name": data.name,
        "isActive": True,
        "createdAt": datetime.now(timezone.utc)
    }
    result = devices_col.insert_one(device)
    device["id"] = str(result.inserted_id)
    return device

@app.patch("/api/devices/{deviceId}")
async def update_device(deviceId: str, data: DeviceUpdate):
    update_data = {k: v for k, v in data.dict().items() if v is not None}
    result = devices_col.find_one_and_update(
        {"deviceId": deviceId},
        {"$set": update_data},
        return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Dispositivo não encontrado")
    return serialize_doc(result)

@app.delete("/api/devices/{deviceId}")
async def delete_device(deviceId: str):
    devices_col.delete_one({"deviceId": deviceId})
    return {"message": "Dispositivo removido com sucesso"}

# ============ GUEST INTAKE ROUTES ============
@app.post("/api/intake")
async def create_intake(data: GuestIntakeCreate):
    intake = {
        "tableNumber": data.tableNumber,
        "partySize": data.partySize,
        "allergies": data.allergies,
        "preferences": data.preferences,
        "specialOccasion": data.specialOccasion,
        "createdAt": datetime.now(timezone.utc)
    }
    result = guest_intake_col.insert_one(intake)
    intake["id"] = str(result.inserted_id)
    return intake

@app.get("/api/intake/table/{tableNumber}")
async def get_intake_by_table(tableNumber: int):
    intake = guest_intake_col.find_one(
        {"tableNumber": tableNumber},
        sort=[("createdAt", -1)]
    )
    return serialize_doc(intake) if intake else None

# ============ AI CHAT ROUTE ============
@app.post("/api/ai/chat")
async def ai_chat(data: AIChatRequest):
    try:
        # Get menu data for context
        categories = list(categories_col.find())
        menu_context = []
        for cat in categories:
            cat_id = str(cat["_id"])
            items = list(menu_items_col.find({"categoryId": cat_id, "available": True}))
            for item in items:
                menu_context.append(f"{cat['name']}: {item['name']} (€{item['price']}, preparo: {item.get('prepTime', 15)}min, alérgenos: {item.get('allergens', 'nenhum')})")
        
        menu_str = "\n".join(menu_context)
        
        system_message = f"""Você é um assistente de restaurante amigável e especializado em gastronomia. 
Você ajuda clientes a escolherem pratos do cardápio baseado em suas preferências.

CARDÁPIO COMPLETO:
{menu_str}

REGRAS:
- Sempre mencione o preço dos pratos
- Informe sobre alérgenos quando relevante
- Mencione o tempo de preparo
- Seja simpático e use português brasileiro
- Recomende pratos baseado nas preferências do cliente"""

        api_key = os.environ.get("EMERGENT_LLM_KEY")
        
        chat = LlmChat(
            api_key=api_key,
            session_id=f"table-{data.tableNumber or 'general'}",
            system_message=system_message
        ).with_model("openai", "gpt-4o-mini")
        
        user_message = UserMessage(text=data.message)
        response = await chat.send_message(user_message)
        
        return {
            "response": response,
            "recommendations": []
        }
    except Exception as e:
        print(f"AI Chat error: {e}")
        raise HTTPException(status_code=500, detail="Erro ao processar sua pergunta")

# ============ TERMINALS ROUTE (Placeholder) ============
@app.get("/api/terminals")
async def get_terminals():
    # Placeholder - would integrate with Stripe Terminal in production
    return []

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
