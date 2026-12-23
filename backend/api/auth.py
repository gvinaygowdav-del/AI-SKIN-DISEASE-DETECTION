import os
from datetime import datetime, timedelta, timezone

import jwt
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, EmailStr
from pwdlib import PasswordHash
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from database import SessionLocal
from models.user import User
from schemas.user import UserCreate, UserResponse


# ==================================================
# ROUTER
# ==================================================

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


# ==================================================
# PASSWORD HASHING
# ==================================================

password_hash = PasswordHash.recommended()


# ==================================================
# HTTP BEARER AUTHENTICATION
# ==================================================

security = HTTPBearer()


# ==================================================
# JWT CONFIGURATION
# ==================================================

JWT_SECRET = os.getenv("JWT_SECRET")

if not JWT_SECRET:
    raise RuntimeError(
        "JWT_SECRET is not configured. Set JWT_SECRET in your backend environment."
    )

JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60


# ==================================================
# REQUEST / RESPONSE SCHEMAS
# ==================================================

class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str


# ==================================================
# DATABASE DEPENDENCY
# ==================================================

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ==================================================
# CREATE JWT TOKEN
# ==================================================

def create_access_token(user_id: int) -> str:
    expires = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": str(user_id),
        "exp": expires
    }

    return jwt.encode(
        payload,
        JWT_SECRET,
        algorithm=JWT_ALGORITHM
    )


# ==================================================
# GET CURRENT USER FROM JWT
# ==================================================

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            JWT_SECRET,
            algorithms=[JWT_ALGORITHM]
        )

        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication token"
            )

        try:
            user_id = int(user_id)
        except (TypeError, ValueError) as exc:
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication token"
            ) from exc

    except jwt.ExpiredSignatureError as exc:
        raise HTTPException(
            status_code=401,
            detail="Authentication token has expired"
        ) from exc

    except jwt.InvalidTokenError as exc:
        raise HTTPException(
            status_code=401,
            detail="Invalid authentication token"
        ) from exc

    user = db.query(User).filter(User.id == user_id).first()

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="User not found"
        )

    return user


# ==================================================
# REGISTER
# POST /auth/register
# ==================================================

@router.post(
    "/register",
    response_model=UserResponse
)
def register_user(
    user_data: UserCreate,
    db: Session = Depends(get_db)
):
    try:
        existing_user = (
            db.query(User)
            .filter(User.email == user_data.email)
            .first()
        )

        if existing_user:
            raise HTTPException(
                status_code=400,
                detail="Email already registered"
            )

        hashed_password = password_hash.hash(user_data.password)

        new_user = User(
            name=user_data.name,
            email=user_data.email,
            password_hash=hashed_password
        )

        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        return new_user

    except HTTPException:
        raise

    except SQLAlchemyError as exc:
        db.rollback()
        # Detailed exception is printed only to the server terminal.
        print("Registration database error:", repr(exc))
        raise HTTPException(
            status_code=500,
            detail="Registration database error. Check the backend terminal."
        ) from exc

    except Exception as exc:
        db.rollback()
        print("Registration error:", repr(exc))
        raise HTTPException(
            status_code=500,
            detail="Registration failed. Check the backend terminal."
        ) from exc


# ==================================================
# LOGIN
# POST /auth/login
# ==================================================

@router.post(
    "/login",
    response_model=TokenResponse
)
def login_user(
    login_data: LoginRequest,
    db: Session = Depends(get_db)
):
    user = (
        db.query(User)
        .filter(User.email == login_data.email)
        .first()
    )

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    try:
        password_valid = password_hash.verify(
            login_data.password,
            user.password_hash
        )
    except Exception as exc:
        print("Password verification error:", repr(exc))
        raise HTTPException(
            status_code=500,
            detail="Could not verify password. Check the backend terminal."
        ) from exc

    if not password_valid:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    return {
        "access_token": create_access_token(user.id),
        "token_type": "bearer"
    }


# ==================================================
# CURRENT USER
# GET /auth/me
# ==================================================

@router.get(
    "/me",
    response_model=UserResponse
)
def get_me(
    current_user: User = Depends(get_current_user)
):
    return current_user
