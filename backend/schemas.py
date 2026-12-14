from datetime import date as Date
from typing import Literal
from pydantic import BaseModel, Field

class Deadline(BaseModel):
    title: str = Field(min_length=1)
    due_date: Date
    type: Literal["homework", "quiz", "exam", "project", "essay", "other"]
    is_extra_credit: bool = False
    weight: float = Field(default=None, ge=0, le=100)

class GradeCategory(BaseModel):
    name: str = Field(min_length=1)
    percent: float = Field(ge=0, le=100)

class Syllabus(BaseModel):
    deadlines: list[Deadline]
    grade_categories: list[GradeCategory]