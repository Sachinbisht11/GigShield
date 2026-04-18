from datetime import datetime, timezone 
from fastapi import HTTPException
from database.Database import db
from typing import Optional
from models import Auth
import bcrypt


class AuthError(Exception) :
    def __init__(self, message: str):
        self.message = message


# ✅ FIXED: HASH PASSWORD BEFORE SAVING
async def create_auth(auth: Auth) -> str:
    """
    Inserts a new auth document for a worker.
    Password is hashed before storing.
    """

    # 🔥 HASH PASSWORD
    hashed_password = bcrypt.hashpw(
        auth.password.encode(),
        bcrypt.gensalt()
    ).decode()

    # Convert model to dict
    auth_dict = auth.model_dump()

    # Replace plain password with hashed one
    auth_dict["password"] = hashed_password

    # Insert into DB
    result = await db.get_database().auth.insert_one(auth_dict)
    return str(result.inserted_id)


async def get_auth(id: str) -> Optional[dict]:
    if '@' in id :
        return await db.get_database().auth.find_one({"email": id})
    else :
        return await db.get_database().auth.find_one({"mobile": id})


async def login(id: str, plain_password: str) -> dict[str, str]:
    auth = await get_auth(id)
    if not auth:
        raise AuthError(message="Invalid credentials")
    
    if not bcrypt.checkpw(plain_password.encode(), auth["password"].encode()):
        raise AuthError(message="Invalid credentials")
    
    await update_last_login(auth["mobile"])
    return {"worker_id" : auth["worker_id"]}
    


async def update_last_login(mobile: str) -> bool:
    result = await db.get_database().auth.update_one(
        {"mobile": mobile},
        {"$set": {"last_login": datetime.now(timezone.utc)}}
    )
    return result.modified_count > 0


async def update_password(id: str, new_password: str) -> bool:
    field = "mobile"
    if '@' in id :
        field = 'email'
    hashed = bcrypt.hashpw(new_password.encode(), bcrypt.gensalt()).decode()
    result = await db.get_database().auth.update_one(
        {field: id},
        {"$set": {"password": hashed}}  # 🔥 FIXED FIELD NAME
    )
    return result.modified_count > 0


async def delete_auth(worker_id: str) -> bool:
    result = await db.get_database().auth.delete_one({"worker_id": worker_id})
    return result.deleted_count > 0