import re

from pydantic import BaseModel, Field, field_validator


class ModelCreate(BaseModel):
    id: str = Field(
        description="模型ID"
    )
    @field_validator("id")
    @classmethod
    def validate_id(cls, value: str): 
        if not value.strip():
            raise ValueError("模型ID不能为空")

        if not re.fullmatch(r"[^\s/]+", value):
            raise ValueError("模型ID不能包含空白字符或斜杠")

        return value
    
    name: str = Field(
        min_length=1,
        description="模型名称",
        pattern=r"\S"
    )
    provider: str = Field(
        min_length=1,
        pattern=r"\S"
    )
    enabled: bool = Field(
        default=True
    )

class ModelStatusUpdate(BaseModel):
    enabled: bool

class ModelQuery(BaseModel):
    id: str | None = Field(
        default=None,
        description="模型ID"
    )
    keyword: str | None = Field(
        default=None,
        max_length=100,
        description="搜索关键词"
    )
    provider: str | None = Field(
        default=None,
        description="提供商"
    )
    enabled: bool | None = Field(
        default=None,
        description="是否启用"
    )
    page: int = Field(
        default=1,
        ge=1, 
        description="页码，从1开始"
    )
    page_size: int = Field(
        default=10,
        ge=1, 
        le=100, 
        description="每页显示的模型数量，最大为100"
    )

class ModelResponse(BaseModel):
    id: str
    name: str
    provider: str
    enabled: bool

# class ModelListResponse(BaseModel):
#     items: list[ModelResponse]
#     total: int
#     page: int
#     page_size: int