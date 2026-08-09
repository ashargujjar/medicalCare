import jwt
import os
from dotenv import load_dotenv


jwtSecret=os.getenv("JWT_SECRET")

async def VerifyJwt(auth_header: str):
    try:
        if not jwtSecret:
            raise Exception("JWT Secret not found")
        if not auth_header or not auth_header.startswith("Bearer "):
            raise Exception("Invalid token format")
        token=auth_header.split(" ")[1]
        return token
    except jwt.exceptions.InvalidTokenError:
        raise Exception("Invalid token")        

