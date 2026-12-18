from typing import Generic, TypeVar

from pydantic import BaseModel, Field

T = TypeVar("T")

class ApiResponse(BaseModel, Generic[T]):
    code: int = 0
    message: str = 'success'
    data: T | None = None

class PageResult(BaseModel, Generic[T]):
    items: list[T] = Field(default_factory=list)
    total: int = Field(ge = 0)
    page: int = Field(ge = 1)
    page_size: int = Field(ge = 1)
