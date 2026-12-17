from typing import Annotated

from app.mocks.models import models
from app.schemas.models import (
    ModelCreate,
    ModelListResponse,
    ModelQuery,
    ModelResponse,
    ModelStatusUpdate,
)
from fastapi import APIRouter, HTTPException, Query

router = APIRouter(
    prefix="/api/v1",
    tags=["模型管理"],
)

# 查询列表
@router.get("/models", response_model=ModelListResponse)
def get_models(data: Annotated[ModelQuery, Query()]):
    records = [
    item for item in models
    if (data.id is None or data.id == item["id"])
    and (
        data.keyword is None
        or data.keyword.lower() in item["name"].lower()
        or data.keyword.lower() in item["id"].lower()
    )
    and (data.provider is None or data.provider == item["provider"])
    and (data.enabled is None or data.enabled == item["enabled"])
]

    start = (data.page - 1) * data.page_size
    end = start + data.page_size
    result = records[start:end]

    return ModelListResponse.model_validate({
        "items": result,
        "total":len(records),
        "page":data.page,
        "page_size":data.page_size
    })

# 查询详情
@router.get("/models/{model_id}", response_model=ModelResponse)
def get_current_models(model_id: str):
    result = next((item for item in models if item["id"] == model_id), None)
    if result is None:
        raise HTTPException(status_code=404, detail="模型不存在")
    return result

# 新增
@router.post("/models", status_code=201, response_model=ModelResponse)
def add_models(data: ModelCreate):
    if any(item["id"] == data.id for item in models):
        raise HTTPException(status_code=409, detail="模型ID已存在")

    info = data.model_dump()
    models.append(info)
    return data

# 启停
@router.patch("/models/{model_id}", response_model=ModelResponse)
def update_models(
    model_id: str,
    data:ModelStatusUpdate
):
    result = next((item for item in models if item["id"] == model_id), None)
    if result is None:
        raise HTTPException(status_code=404, detail="模型不存在")

    result["enabled"] = data.enabled
    return result

# 删除
@router.delete(
    "/models/{model_id}",
    status_code=204
)
def delete_models(model_id: str):
    result = next((item for item in models if item["id"] == model_id), None)
    if result is None:
        raise HTTPException(status_code=404, detail="模型不存在")
    models.remove(result)
    