from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
import bcrypt
import jwt
from datetime import datetime, timedelta
import httpx
import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'xdcbit_db')]

# JWT Settings
JWT_SECRET = os.environ.get('JWT_SECRET', 'xdcbit_super_secret_key_2025')
JWT_ALGORITHM = "HS256"

# Create the main app
app = FastAPI(title="XDCBIT Exchange API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

security = HTTPBearer()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ===================== MODELS =====================

class UserRegister(BaseModel):
    email: str
    password: str
    phone: Optional[str] = None
    referral_code: Optional[str] = None  # Referral code from another user

class UserLogin(BaseModel):
    email: str
    password: str

def generate_referral_code() -> str:
    import random
    import string
    return ''.join(random.choices(string.ascii_uppercase + string.digits, k=10))

def generate_user_id() -> str:
    import random
    return str(random.randint(10000000, 99999999))

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str = Field(default_factory=generate_user_id)  # Numeric user ID
    email: str
    phone: Optional[str] = None
    is_admin: bool = False
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    wallet: Dict[str, float] = Field(default_factory=lambda: {"USDT": 0.0})
    referral_code: str = Field(default_factory=generate_referral_code)
    referred_by: Optional[str] = None
    referral_count: int = 0
    vip_level: int = 0
    # Youth Certificate
    youth_cert: bool = False
    youth_cert_pending: bool = False
    youth_cert_id_number: Optional[str] = None
    youth_cert_id_photo: Optional[str] = None  # Base64
    # Advanced Certificate
    advanced_cert: bool = False
    advanced_cert_pending: bool = False
    advanced_cert_selfie_photo: Optional[str] = None  # Base64 - holding ID

class CouponCode(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    code: str
    amount: float
    currency: str = "USDT"
    expires_at: datetime
    is_used: bool = False
    used_by: Optional[str] = None
    used_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    created_by: str

class CouponCreate(BaseModel):
    amount: float
    currency: str = "USDT"
    expires_in_minutes: int = 60  # Changed from hours to minutes

class Trade(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    trade_type: str  # "futures", "perpetual", "spot"
    action: str  # "buy", "sell", "call", "put", "long", "short"
    symbol: str
    amount: float
    entry_price: float
    exit_price: Optional[float] = None
    profit_loss: Optional[float] = None
    status: str = "open"  # "open", "closed", "pending"
    leverage: int = 1
    duration: Optional[int] = None  # For futures in seconds
    created_at: datetime = Field(default_factory=datetime.utcnow)
    closed_at: Optional[datetime] = None

class TradeCreate(BaseModel):
    trade_type: str
    action: str
    symbol: str
    amount: float
    leverage: int = 1
    duration: Optional[int] = None

class DepositAddress(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    network: str  # "TRC20", "ERC20"
    address: str
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)

class AppSettings(BaseModel):
    app_name: str = "XDCBIT"
    app_logo: Optional[str] = None  # Base64 encoded
    primary_color: str = "#00C853"
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class Deposit(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    amount: float
    currency: str
    network: str
    tx_hash: Optional[str] = None
    status: str = "pending"  # "pending", "confirmed", "rejected"
    created_at: datetime = Field(default_factory=datetime.utcnow)

class Withdrawal(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    amount: float
    currency: str
    network: str
    address: str
    status: str = "pending"  # "pending", "approved", "rejected", "completed"
    created_at: datetime = Field(default_factory=datetime.utcnow)

# ===================== HELPER FUNCTIONS =====================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode(), hashed.encode())

def create_token(user_id: str, is_admin: bool = False) -> str:
    payload = {
        "user_id": user_id,
        "is_admin": is_admin,
        "exp": datetime.utcnow() + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    payload = decode_token(token)
    user = await db.users.find_one({"id": payload["user_id"]})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

async def get_admin_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    user = await get_current_user(credentials)
    if not user.get("is_admin"):
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

def generate_coupon_code() -> str:
    import random
    import string
    return ''.join(random.choices(string.ascii_uppercase + string.digits, k=12))

# ===================== AUTH ROUTES =====================

@api_router.post("/auth/register")
async def register(data: UserRegister):
    # Check if user exists
    existing = await db.users.find_one({"email": data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    referred_by_id = None
    # Check if referral code is valid
    if data.referral_code:
        referrer = await db.users.find_one({"referral_code": data.referral_code})
        if referrer:
            referred_by_id = referrer["id"]
    
    user = User(
        email=data.email,
        phone=data.phone,
        wallet={"USDT": 0.0, "BTC": 0.0, "ETH": 0.0, "TRX": 0.0},
        referred_by=referred_by_id
    )
    user_dict = user.dict()
    user_dict["password_hash"] = hash_password(data.password)
    
    await db.users.insert_one(user_dict)
    
    # Update referrer's count and VIP level
    if referred_by_id:
        # Get VIP settings
        vip_settings = await db.vip_settings.find_one({"_id": "main"})
        if not vip_settings:
            vip_settings = {"vip1": 5, "vip2": 15, "vip3": 30, "vip4": 50, "vip5": 100}
        
        # Increment referral count
        await db.users.update_one(
            {"id": referred_by_id},
            {"$inc": {"referral_count": 1}}
        )
        
        # Get updated referrer
        referrer = await db.users.find_one({"id": referred_by_id})
        new_count = referrer.get("referral_count", 0)
        
        # Calculate VIP level
        vip_level = 0
        if new_count >= vip_settings.get("vip5", 100):
            vip_level = 5
        elif new_count >= vip_settings.get("vip4", 50):
            vip_level = 4
        elif new_count >= vip_settings.get("vip3", 30):
            vip_level = 3
        elif new_count >= vip_settings.get("vip2", 15):
            vip_level = 2
        elif new_count >= vip_settings.get("vip1", 5):
            vip_level = 1
        
        await db.users.update_one(
            {"id": referred_by_id},
            {"$set": {"vip_level": vip_level}}
        )
    
    token = create_token(user.id, user.is_admin)
    return {
        "token": token, 
        "user": {
            "id": user.id, 
            "email": user.email, 
            "is_admin": user.is_admin,
            "referral_code": user.referral_code
        }
    }

@api_router.post("/auth/login")
async def login(data: UserLogin):
    user = await db.users.find_one({"email": data.email})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["id"], user.get("is_admin", False))
    return {
        "token": token, 
        "user": {
            "id": user["id"], 
            "email": user["email"], 
            "is_admin": user.get("is_admin", False)
        }
    }

@api_router.get("/auth/me")
async def get_me(user: dict = Depends(get_current_user)):
    return {
        "id": user["id"],
        "email": user["email"],
        "phone": user.get("phone"),
        "is_admin": user.get("is_admin", False),
        "wallet": user.get("wallet", {}),
        "created_at": user.get("created_at"),
        "referral_code": user.get("referral_code"),
        "referral_count": user.get("referral_count", 0),
        "vip_level": user.get("vip_level", 0),
        "youth_cert": user.get("youth_cert", False),
        "advanced_cert": user.get("advanced_cert", False),
        "referred_by": user.get("referred_by")
    }

@api_router.get("/referrals")
async def get_my_referrals(user: dict = Depends(get_current_user)):
    """Get users who signed up with my referral code"""
    referrals = await db.users.find({"referred_by": user["id"]}).to_list(100)
    return {
        "referrals": [{
            "id": r["id"],
            "email": r["email"],
            "created_at": r.get("created_at")
        } for r in referrals],
        "total": len(referrals)
    }

# ===================== CRYPTO PRICES =====================

@api_router.get("/prices")
async def get_crypto_prices():
    """Get real-time crypto prices from CoinGecko"""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                "https://api.coingecko.com/api/v3/simple/price",
                params={
                    "ids": "bitcoin,ethereum,tron,cardano,chainlink,shiba-inu,filecoin,ripple,solana,dogecoin,binancecoin,polkadot",
                    "vs_currencies": "usd",
                    "include_24hr_change": "true",
                    "include_24hr_vol": "true"
                },
                timeout=10.0
            )
            data = response.json()
            
            # Map to our format
            crypto_map = {
                "bitcoin": {"symbol": "BTC", "name": "Bitcoin"},
                "ethereum": {"symbol": "ETH", "name": "Ethereum"},
                "tron": {"symbol": "TRX", "name": "Tron"},
                "cardano": {"symbol": "ADA", "name": "Cardano"},
                "chainlink": {"symbol": "LINK", "name": "Chainlink"},
                "shiba-inu": {"symbol": "SHIB", "name": "Shiba Inu"},
                "filecoin": {"symbol": "FIL", "name": "Filecoin"},
                "ripple": {"symbol": "XRP", "name": "XRP"},
                "solana": {"symbol": "SOL", "name": "Solana"},
                "dogecoin": {"symbol": "DOGE", "name": "Dogecoin"},
                "binancecoin": {"symbol": "BNB", "name": "BNB"},
                "polkadot": {"symbol": "DOT", "name": "Polkadot"}
            }
            
            prices = []
            for coin_id, info in crypto_map.items():
                if coin_id in data:
                    coin_data = data[coin_id]
                    prices.append({
                        "symbol": info["symbol"],
                        "name": info["name"],
                        "price": coin_data.get("usd", 0),
                        "change_24h": coin_data.get("usd_24h_change", 0),
                        "volume_24h": coin_data.get("usd_24h_vol", 0)
                    })
            
            return {"prices": prices, "updated_at": datetime.utcnow().isoformat()}
    except Exception as e:
        logger.error(f"Error fetching prices: {e}")
        # Return mock data if API fails
        return {
            "prices": [
                {"symbol": "BTC", "name": "Bitcoin", "price": 68131.24, "change_24h": -0.05, "volume_24h": 25000000000},
                {"symbol": "ETH", "name": "Ethereum", "price": 2133.82, "change_24h": -0.03, "volume_24h": 12000000000},
                {"symbol": "TRX", "name": "Tron", "price": 0.31510, "change_24h": -0.02, "volume_24h": 500000000},
                {"symbol": "ADA", "name": "Cardano", "price": 0.2507, "change_24h": 3.64, "volume_24h": 300000000},
                {"symbol": "LINK", "name": "Chainlink", "price": 9.025, "change_24h": 2.70, "volume_24h": 200000000},
                {"symbol": "XRP", "name": "XRP", "price": 1.3509, "change_24h": 0.73, "volume_24h": 800000000},
            ],
            "updated_at": datetime.utcnow().isoformat(),
            "is_mock": True
        }

@api_router.get("/prices/{symbol}")
async def get_single_price(symbol: str):
    """Get price for a single crypto"""
    symbol_map = {
        "BTC": "bitcoin", "ETH": "ethereum", "TRX": "tron",
        "ADA": "cardano", "LINK": "chainlink", "SHIB": "shiba-inu",
        "FIL": "filecoin", "XRP": "ripple", "SOL": "solana",
        "DOGE": "dogecoin", "BNB": "binancecoin", "DOT": "polkadot"
    }
    
    coin_id = symbol_map.get(symbol.upper())
    if not coin_id:
        raise HTTPException(status_code=404, detail="Symbol not found")
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"https://api.coingecko.com/api/v3/simple/price",
                params={
                    "ids": coin_id,
                    "vs_currencies": "usd",
                    "include_24hr_change": "true"
                },
                timeout=10.0
            )
            data = response.json()
            coin_data = data.get(coin_id, {})
            return {
                "symbol": symbol.upper(),
                "price": coin_data.get("usd", 0),
                "change_24h": coin_data.get("usd_24h_change", 0)
            }
    except Exception as e:
        raise HTTPException(status_code=500, detail="Failed to fetch price")

# ===================== TRADING ROUTES =====================

@api_router.post("/trades")
async def create_trade(trade_data: TradeCreate, user: dict = Depends(get_current_user)):
    """Create a new trade"""
    # Get current price
    symbol_map = {
        "BTC": "bitcoin", "ETH": "ethereum", "TRX": "tron",
        "ADA": "cardano", "LINK": "chainlink", "XRP": "ripple"
    }
    
    symbol = trade_data.symbol.replace("/USDT", "").replace("USDT", "")
    
    # Check user balance
    user_wallet = user.get("wallet", {})
    usdt_balance = user_wallet.get("USDT", 0)
    required_amount = trade_data.amount
    
    if usdt_balance < required_amount:
        raise HTTPException(status_code=400, detail="Insufficient USDT balance")
    
    # Get current price
    try:
        async with httpx.AsyncClient() as client:
            coin_id = symbol_map.get(symbol, "bitcoin")
            response = await client.get(
                f"https://api.coingecko.com/api/v3/simple/price",
                params={"ids": coin_id, "vs_currencies": "usd"},
                timeout=10.0
            )
            data = response.json()
            entry_price = data.get(coin_id, {}).get("usd", 0)
    except:
        entry_price = 68000  # Default BTC price
    
    # Create trade
    trade = Trade(
        user_id=user["id"],
        trade_type=trade_data.trade_type,
        action=trade_data.action,
        symbol=trade_data.symbol,
        amount=trade_data.amount,
        entry_price=entry_price,
        leverage=trade_data.leverage,
        duration=trade_data.duration
    )
    
    # Deduct from wallet
    new_balance = usdt_balance - required_amount
    await db.users.update_one(
        {"id": user["id"]},
        {"$set": {"wallet.USDT": new_balance}}
    )
    
    await db.trades.insert_one(trade.dict())
    
    return {"trade": trade.dict(), "new_balance": new_balance}

@api_router.get("/trades")
async def get_user_trades(user: dict = Depends(get_current_user)):
    """Get user's trades"""
    trades = await db.trades.find({"user_id": user["id"]}).sort("created_at", -1).to_list(100)
    return {"trades": trades}

@api_router.post("/trades/{trade_id}/close")
async def close_trade(trade_id: str, user: dict = Depends(get_current_user)):
    """Close an open trade"""
    trade = await db.trades.find_one({"id": trade_id, "user_id": user["id"]})
    if not trade:
        raise HTTPException(status_code=404, detail="Trade not found")
    
    if trade["status"] != "open":
        raise HTTPException(status_code=400, detail="Trade already closed")
    
    # Get current price
    symbol = trade["symbol"].replace("/USDT", "").replace("USDT", "")
    symbol_map = {
        "BTC": "bitcoin", "ETH": "ethereum", "TRX": "tron",
        "ADA": "cardano", "LINK": "chainlink", "XRP": "ripple"
    }
    
    try:
        async with httpx.AsyncClient() as client:
            coin_id = symbol_map.get(symbol, "bitcoin")
            response = await client.get(
                f"https://api.coingecko.com/api/v3/simple/price",
                params={"ids": coin_id, "vs_currencies": "usd"},
                timeout=10.0
            )
            data = response.json()
            exit_price = data.get(coin_id, {}).get("usd", trade["entry_price"])
    except:
        exit_price = trade["entry_price"] * 1.001  # Small profit simulation
    
    # Calculate profit/loss
    entry_price = trade["entry_price"]
    amount = trade["amount"]
    leverage = trade.get("leverage", 1)
    action = trade["action"]
    
    if action in ["buy", "long", "call"]:
        price_change = (exit_price - entry_price) / entry_price
    else:
        price_change = (entry_price - exit_price) / entry_price
    
    profit_loss = amount * price_change * leverage
    
    # Update trade
    await db.trades.update_one(
        {"id": trade_id},
        {"$set": {
            "exit_price": exit_price,
            "profit_loss": profit_loss,
            "status": "closed",
            "closed_at": datetime.utcnow()
        }}
    )
    
    # Update user wallet
    user_wallet = user.get("wallet", {})
    new_balance = user_wallet.get("USDT", 0) + amount + profit_loss
    await db.users.update_one(
        {"id": user["id"]},
        {"$set": {"wallet.USDT": new_balance}}
    )
    
    return {
        "profit_loss": profit_loss,
        "exit_price": exit_price,
        "new_balance": new_balance
    }

# ===================== WALLET ROUTES =====================

@api_router.get("/wallet")
async def get_wallet(user: dict = Depends(get_current_user)):
    """Get user's wallet"""
    return {"wallet": user.get("wallet", {})}

@api_router.post("/wallet/redeem")
async def redeem_coupon(code: str, user: dict = Depends(get_current_user)):
    """Redeem a coupon code"""
    coupon = await db.coupons.find_one({"code": code})
    
    if not coupon:
        raise HTTPException(status_code=404, detail="Invalid coupon code")
    
    if coupon["is_used"]:
        raise HTTPException(status_code=400, detail="Coupon already used")
    
    if datetime.utcnow() > coupon["expires_at"]:
        raise HTTPException(status_code=400, detail="Coupon expired")
    
    # Add to user wallet
    currency = coupon["currency"]
    amount = coupon["amount"]
    user_wallet = user.get("wallet", {})
    current_balance = user_wallet.get(currency, 0)
    new_balance = current_balance + amount
    
    await db.users.update_one(
        {"id": user["id"]},
        {"$set": {f"wallet.{currency}": new_balance}}
    )
    
    # Mark coupon as used
    await db.coupons.update_one(
        {"id": coupon["id"]},
        {"$set": {
            "is_used": True,
            "used_by": user["id"],
            "used_at": datetime.utcnow()
        }}
    )
    
    return {
        "message": f"Successfully added {amount} {currency} to your wallet",
        "amount": amount,
        "currency": currency,
        "new_balance": new_balance
    }

# ===================== DEPOSIT/WITHDRAWAL =====================

@api_router.get("/deposit/addresses")
async def get_deposit_addresses():
    """Get deposit addresses"""
    addresses = await db.deposit_addresses.find({"is_active": True}).to_list(10)
    # Convert ObjectId to string for JSON serialization
    result = []
    for addr in addresses:
        addr_dict = {k: v for k, v in addr.items() if k != '_id'}
        result.append(addr_dict)
    return {"addresses": result}

@api_router.post("/deposit")
async def create_deposit(
    amount: float,
    currency: str,
    network: str,
    tx_hash: Optional[str] = None,
    user: dict = Depends(get_current_user)
):
    """Create a deposit request"""
    deposit = Deposit(
        user_id=user["id"],
        amount=amount,
        currency=currency,
        network=network,
        tx_hash=tx_hash
    )
    await db.deposits.insert_one(deposit.dict())
    return {"deposit": deposit.dict()}

@api_router.post("/withdrawal")
async def create_withdrawal(
    amount: float,
    currency: str,
    network: str,
    address: str,
    user: dict = Depends(get_current_user)
):
    """Create a withdrawal request"""
    # Check balance
    user_wallet = user.get("wallet", {})
    current_balance = user_wallet.get(currency, 0)
    
    if current_balance < amount:
        raise HTTPException(status_code=400, detail="Insufficient balance")
    
    withdrawal = Withdrawal(
        user_id=user["id"],
        amount=amount,
        currency=currency,
        network=network,
        address=address
    )
    
    # Deduct from wallet
    await db.users.update_one(
        {"id": user["id"]},
        {"$set": {f"wallet.{currency}": current_balance - amount}}
    )
    
    await db.withdrawals.insert_one(withdrawal.dict())
    return {"withdrawal": withdrawal.dict()}

@api_router.get("/transactions")
async def get_transactions(user: dict = Depends(get_current_user)):
    """Get user's deposit and withdrawal history"""
    deposits = await db.deposits.find({"user_id": user["id"]}).sort("created_at", -1).to_list(50)
    withdrawals = await db.withdrawals.find({"user_id": user["id"]}).sort("created_at", -1).to_list(50)
    return {"deposits": deposits, "withdrawals": withdrawals}

# ===================== ADMIN ROUTES =====================

@api_router.post("/admin/login")
async def admin_login(data: UserLogin):
    """Admin login"""
    user = await db.users.find_one({"email": data.email, "is_admin": True})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid admin credentials")
    
    if not verify_password(data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid admin credentials")
    
    token = create_token(user["id"], True)
    return {"token": token, "user": {"id": user["id"], "email": user["email"], "is_admin": True}}

@api_router.post("/admin/coupons")
async def create_coupon(data: CouponCreate, admin: dict = Depends(get_admin_user)):
    """Create a coupon code"""
    code = generate_coupon_code()
    
    coupon = CouponCode(
        code=code,
        amount=data.amount,
        currency=data.currency,
        expires_at=datetime.utcnow() + timedelta(hours=data.expires_in_hours),
        created_by=admin["id"]
    )
    
    await db.coupons.insert_one(coupon.dict())
    return {"coupon": coupon.dict()}

@api_router.get("/admin/coupons")
async def get_all_coupons(admin: dict = Depends(get_admin_user)):
    """Get all coupons"""
    coupons = await db.coupons.find().sort("created_at", -1).to_list(100)
    # Remove _id from each coupon for JSON serialization
    result = []
    for c in coupons:
        coupon_dict = {k: v for k, v in c.items() if k != '_id'}
        result.append(coupon_dict)
    return {"coupons": result}

@api_router.delete("/admin/coupons/{coupon_id}")
async def delete_coupon(coupon_id: str, admin: dict = Depends(get_admin_user)):
    """Delete a coupon"""
    result = await db.coupons.delete_one({"id": coupon_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Coupon not found")
    return {"message": "Coupon deleted"}

@api_router.get("/admin/users")
async def get_all_users(admin: dict = Depends(get_admin_user)):
    """Get all users"""
    users = await db.users.find().to_list(1000)
    return {"users": [{
        "id": u["id"],
        "email": u["email"],
        "phone": u.get("phone"),
        "wallet": u.get("wallet", {}),
        "is_admin": u.get("is_admin", False),
        "is_active": u.get("is_active", True),
        "created_at": u.get("created_at")
    } for u in users]}

@api_router.post("/admin/users/{user_id}/add-balance")
async def add_user_balance(user_id: str, amount: float, currency: str = "USDT", admin: dict = Depends(get_admin_user)):
    """Add balance to user wallet"""
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    current_balance = user.get("wallet", {}).get(currency, 0)
    new_balance = current_balance + amount
    
    await db.users.update_one(
        {"id": user_id},
        {"$set": {f"wallet.{currency}": new_balance}}
    )
    
    return {"message": f"Added {amount} {currency}", "new_balance": new_balance}

@api_router.post("/admin/deposit-addresses")
async def create_deposit_address(network: str, address: str, admin: dict = Depends(get_admin_user)):
    """Create a deposit address"""
    deposit_addr = DepositAddress(network=network, address=address)
    await db.deposit_addresses.insert_one(deposit_addr.dict())
    return {"address": deposit_addr.dict()}

@api_router.get("/admin/deposit-addresses")
async def get_admin_deposit_addresses(admin: dict = Depends(get_admin_user)):
    """Get all deposit addresses"""
    addresses = await db.deposit_addresses.find().to_list(100)
    result = []
    for addr in addresses:
        addr_dict = {k: v for k, v in addr.items() if k != '_id'}
        result.append(addr_dict)
    return {"addresses": result}

@api_router.delete("/admin/deposit-addresses/{address_id}")
async def delete_deposit_address(address_id: str, admin: dict = Depends(get_admin_user)):
    """Delete a deposit address"""
    result = await db.deposit_addresses.delete_one({"id": address_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Address not found")
    return {"message": "Address deleted"}

@api_router.get("/admin/deposits")
async def get_all_deposits(admin: dict = Depends(get_admin_user)):
    """Get all deposits"""
    deposits = await db.deposits.find().sort("created_at", -1).to_list(100)
    result = []
    for d in deposits:
        dep_dict = {k: v for k, v in d.items() if k != '_id'}
        result.append(dep_dict)
    return {"deposits": result}

@api_router.post("/admin/deposits/{deposit_id}/approve")
async def approve_deposit(deposit_id: str, admin: dict = Depends(get_admin_user)):
    """Approve a deposit"""
    deposit = await db.deposits.find_one({"id": deposit_id})
    if not deposit:
        raise HTTPException(status_code=404, detail="Deposit not found")
    
    # Add to user wallet
    user = await db.users.find_one({"id": deposit["user_id"]})
    if user:
        current_balance = user.get("wallet", {}).get(deposit["currency"], 0)
        await db.users.update_one(
            {"id": deposit["user_id"]},
            {"$set": {f"wallet.{deposit['currency']}": current_balance + deposit["amount"]}}
        )
    
    await db.deposits.update_one(
        {"id": deposit_id},
        {"$set": {"status": "confirmed"}}
    )
    
    return {"message": "Deposit approved"}

@api_router.get("/admin/withdrawals")
async def get_all_withdrawals(admin: dict = Depends(get_admin_user)):
    """Get all withdrawals"""
    withdrawals = await db.withdrawals.find().sort("created_at", -1).to_list(100)
    result = []
    for w in withdrawals:
        w_dict = {k: v for k, v in w.items() if k != '_id'}
        result.append(w_dict)
    return {"withdrawals": result}

@api_router.post("/admin/withdrawals/{withdrawal_id}/approve")
async def approve_withdrawal(withdrawal_id: str, admin: dict = Depends(get_admin_user)):
    """Approve a withdrawal"""
    await db.withdrawals.update_one(
        {"id": withdrawal_id},
        {"$set": {"status": "completed"}}
    )
    return {"message": "Withdrawal approved"}

@api_router.post("/admin/withdrawals/{withdrawal_id}/reject")
async def reject_withdrawal(withdrawal_id: str, admin: dict = Depends(get_admin_user)):
    """Reject a withdrawal and refund"""
    withdrawal = await db.withdrawals.find_one({"id": withdrawal_id})
    if not withdrawal:
        raise HTTPException(status_code=404, detail="Withdrawal not found")
    
    # Refund to user
    user = await db.users.find_one({"id": withdrawal["user_id"]})
    if user:
        current_balance = user.get("wallet", {}).get(withdrawal["currency"], 0)
        await db.users.update_one(
            {"id": withdrawal["user_id"]},
            {"$set": {f"wallet.{withdrawal['currency']}": current_balance + withdrawal["amount"]}}
        )
    
    await db.withdrawals.update_one(
        {"id": withdrawal_id},
        {"$set": {"status": "rejected"}}
    )
    
    return {"message": "Withdrawal rejected and refunded"}

# ===================== APP SETTINGS =====================

@api_router.get("/settings")
async def get_app_settings():
    """Get app settings"""
    settings = await db.app_settings.find_one({"_id": "main"})
    if not settings:
        settings = AppSettings().dict()
    return settings

@api_router.post("/admin/settings")
async def update_app_settings(
    app_name: Optional[str] = None,
    primary_color: Optional[str] = None,
    admin: dict = Depends(get_admin_user)
):
    """Update app settings"""
    update_data = {"updated_at": datetime.utcnow()}
    if app_name:
        update_data["app_name"] = app_name
    if primary_color:
        update_data["primary_color"] = primary_color
    
    await db.app_settings.update_one(
        {"_id": "main"},
        {"$set": update_data},
        upsert=True
    )
    
    return {"message": "Settings updated"}

@api_router.post("/admin/settings/logo")
async def update_app_logo(file: UploadFile = File(...), admin: dict = Depends(get_admin_user)):
    """Update app logo"""
    contents = await file.read()
    base64_logo = base64.b64encode(contents).decode()
    
    await db.app_settings.update_one(
        {"_id": "main"},
        {"$set": {"app_logo": base64_logo, "updated_at": datetime.utcnow()}},
        upsert=True
    )
    
    return {"message": "Logo updated"}

# ===================== STATS =====================

@api_router.get("/admin/stats")
async def get_admin_stats(admin: dict = Depends(get_admin_user)):
    """Get admin dashboard stats"""
    total_users = await db.users.count_documents({})
    total_deposits = await db.deposits.count_documents({})
    total_withdrawals = await db.withdrawals.count_documents({})
    total_trades = await db.trades.count_documents({})
    pending_deposits = await db.deposits.count_documents({"status": "pending"})
    pending_withdrawals = await db.withdrawals.count_documents({"status": "pending"})
    
    return {
        "total_users": total_users,
        "total_deposits": total_deposits,
        "total_withdrawals": total_withdrawals,
        "total_trades": total_trades,
        "pending_deposits": pending_deposits,
        "pending_withdrawals": pending_withdrawals
    }

# ===================== VIP SETTINGS =====================

@api_router.get("/admin/vip-settings")
async def get_vip_settings(admin: dict = Depends(get_admin_user)):
    """Get VIP level settings"""
    settings = await db.vip_settings.find_one({"_id": "main"})
    if not settings:
        settings = {"vip1": 5, "vip2": 15, "vip3": 30, "vip4": 50, "vip5": 100}
        await db.vip_settings.update_one(
            {"_id": "main"},
            {"$set": settings},
            upsert=True
        )
    return settings

@api_router.post("/admin/vip-settings")
async def update_vip_settings(
    vip1: int = 5,
    vip2: int = 15,
    vip3: int = 30,
    vip4: int = 50,
    vip5: int = 100,
    admin: dict = Depends(get_admin_user)
):
    """Update VIP level thresholds"""
    await db.vip_settings.update_one(
        {"_id": "main"},
        {"$set": {"vip1": vip1, "vip2": vip2, "vip3": vip3, "vip4": vip4, "vip5": vip5}},
        upsert=True
    )
    return {"message": "VIP settings updated"}

@api_router.post("/admin/users/{user_id}/set-vip")
async def set_user_vip(user_id: str, vip_level: int, admin: dict = Depends(get_admin_user)):
    """Manually set user VIP level"""
    if vip_level < 0 or vip_level > 5:
        raise HTTPException(status_code=400, detail="VIP level must be between 0 and 5")
    
    result = await db.users.update_one(
        {"id": user_id},
        {"$set": {"vip_level": vip_level}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": f"VIP level set to {vip_level}"}

@api_router.post("/admin/users/{user_id}/certifications")
async def update_user_certs(
    user_id: str,
    youth_cert: Optional[bool] = None,
    advanced_cert: Optional[bool] = None,
    admin: dict = Depends(get_admin_user)
):
    """Update user certifications"""
    update_data = {}
    if youth_cert is not None:
        update_data["youth_cert"] = youth_cert
    if advanced_cert is not None:
        update_data["advanced_cert"] = advanced_cert
    
    if not update_data:
        raise HTTPException(status_code=400, detail="No certification data provided")
    
    result = await db.users.update_one(
        {"id": user_id},
        {"$set": update_data}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "Certifications updated"}

# ===================== SEED ADMIN =====================

@api_router.post("/seed-admin")
async def seed_admin():
    """Create default admin user"""
    admin_email = "admin@xdcbit.com"
    existing = await db.users.find_one({"email": admin_email})
    if existing:
        return {"message": "Admin already exists"}
    
    admin = User(
        email=admin_email,
        is_admin=True,
        wallet={"USDT": 100000.0, "BTC": 10.0, "ETH": 100.0}
    )
    admin_dict = admin.dict()
    admin_dict["password_hash"] = hash_password("admin123")
    
    await db.users.insert_one(admin_dict)
    
    # Create default deposit addresses
    addresses = [
        {"network": "TRC20", "address": "TYourTRC20AddressHere"},
        {"network": "ERC20", "address": "0xYourERC20AddressHere"}
    ]
    for addr in addresses:
        deposit_addr = DepositAddress(**addr)
        await db.deposit_addresses.insert_one(deposit_addr.dict())
    
    # Create default app settings
    settings = AppSettings()
    await db.app_settings.update_one(
        {"_id": "main"},
        {"$set": settings.dict()},
        upsert=True
    )
    
    return {"message": "Admin created", "email": admin_email, "password": "admin123"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
