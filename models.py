from pydantic import BaseModel
from typing import List, Optional

class Profile(BaseModel):
    id: int
    name: str
    age: int
    location: str
    bio: str
    image: str
    tags: List[str]

class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None
    location: Optional[str] = None
    bio: Optional[str] = None
    image: Optional[str] = None
    tags: Optional[List[str]] = None
