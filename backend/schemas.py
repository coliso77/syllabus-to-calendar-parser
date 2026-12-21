from datetime import date as Date
from typing import Literal
from pydantic import BaseModel, Field

class Deadline(BaseModel):
    title: str = Field(min_length=1)
    due_date: Date
    description: str = Field(min_length=10, max_length=200)

class Syllabus(BaseModel):
    deadlines: list[Deadline] = Field(min_length=1)