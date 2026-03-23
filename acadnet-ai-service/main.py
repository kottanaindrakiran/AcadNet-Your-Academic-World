from fastapi import FastAPI
from pydantic import BaseModel
from typing import List, Optional
import uvicorn

app = FastAPI(title="AcadNet AI Service")

class ProjectRecommendRequest(BaseModel):
    user_interests: List[str]
    user_skills: List[str]
    branch: str
    exclude_ids: List[str] = []

class MentorRecommendRequest(BaseModel):
    user_branch: str
    user_interests: List[str]
    user_skills: List[str]

@app.post("/recommend/projects")
async def recommend_projects(request: ProjectRecommendRequest):
    # Dummy implementation
    return {"recommended_project_ids": []}

@app.post("/recommend/mentors")
async def recommend_mentors(request: MentorRecommendRequest):
    # Dummy implementation
    return {"recommended_mentor_ids": []}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8001)
