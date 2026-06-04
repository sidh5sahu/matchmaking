import json
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
from models import Profile

app = FastAPI(title="MatchMaking API")

# Enable CORS for frontend interaction
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Helper to load profiles
def load_profiles():
    with open("profiles.json", "r") as f:
        return json.load(f)

# Helper to save profiles (for potential updates)
def save_profiles(profiles):
    with open("profiles.json", "w") as f:
        json.dump(profiles, f, indent=4)

@app.get("/api/matches", response_model=List[Profile])
async def get_matches():
    return load_profiles()

@app.get("/api/search", response_model=List[Profile])
async def search_matches(query: Optional[str] = None, min_age: Optional[int] = None, max_age: Optional[int] = None):
    profiles = load_profiles()
    results = profiles
    
    if query:
        query = query.lower()
        results = [
            p for p in results 
            if query in p["name"].lower() or 
               query in p["bio"].lower() or 
               any(query in tag.lower() for tag in p["tags"]) or
               query in p["location"].lower()
        ]
    
    if min_age is not None:
        results = [p for p in results if p["age"] >= min_age]
    
    if max_age is not None:
        results = [p for p in results if p["age"] <= max_age]
        
    return results

@app.post("/api/like/{profile_id}")
async def like_profile(profile_id: int):
    profiles = load_profiles()
    for p in profiles:
        if p["id"] == profile_id:
            # Here we could update a 'likes' counter or a user's matched list
            print(f"Profile {profile_id} ({p['name']}) liked!")
            return {"status": "success", "message": f"Liked {p['name']}"}
    
    raise HTTPException(status_code=404, detail="Profile not found")

@app.post("/api/dislike/{profile_id}")
async def dislike_profile(profile_id: int):
    profiles = load_profiles()
    for p in profiles:
        if p["id"] == profile_id:
            print(f"Profile {profile_id} ({p['name']}) disliked!")
            return {"status": "success", "message": f"Disliked {p['name']}"}
            
    raise HTTPException(status_code=404, detail="Profile not found")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
