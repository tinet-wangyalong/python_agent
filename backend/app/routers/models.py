from typing import Annotated

from fastapi import APIRouter, Body, HTTPException, Query

from app.mocks.models import models

router = APIRouter(
    prefix="/api/v1",
    tags=["模型管理"],
)

# 查询列表
@router.get("/models")
def get_models(
    keyword: Annotated[str | None, Query(max_length=100, description="搜索关键词")] = None,
    provider: Annotated[str | None, Query(description="提供商")] = None,
    enabled: Annotated[bool | None, Query(description="是否启用")] = None,
    page: Annotated[int, Query(ge=1, description="页码，从1开始")] = 1,
    page_size: Annotated[int, Query(ge=1, le=100, description="每页显示的模型数量，最大为100")] = 10
):
    records = [items for items in models if (keyword is None or keyword.lower() in items["name"].lower()) and
     (provider is None or provider.lower() == items["provider"].lower()) and
     (enabled is None or enabled == items["enabled"])]

    start = (page - 1) * page_size
    end = start + page_size
    result = records[start:end]

    return {
        "items":result,
        "total": len(records),
        "page": page,
        "page_size": page_size
    }

# 查询详情
@router.get("/models/{model_id}")
def get_current_models(model_id: str):
    result = next((item for item in models if item["id"] == model_id), None)
    if result is None:
        raise HTTPException(status_code=404, detail="模型不存在")
    return result

# 新增
@router.post("/models")
def add_models(
    id: str,
    name: str,
    provider: str,
    enabled: Annotated[bool, Body(embed=True)] = True
):
    if any(item["id"] == id for item in models):
        raise HTTPException(status_code=409, detail="模型ID已存在")
    if id == "" or name == "" or provider == "" or type(id) != str or type(name) != str or type(provider) != str or type(enabled) != bool:
        raise HTTPException(status_code=422, detail="模型ID、名称和提供商不能为空且必须为字符串类型，enabled必须为布尔类型")

    data = {
        "id": id,
        "name": name,
        "provider": provider,
        "enabled": enabled
    }
    models.append(data)
    return data

# 启停
@router.put("/models/{model_id}")
def update_models(
    model_id: str,
    enabled: bool
):
    if not any(model_id == item["id"] for item in models):
        raise HTTPException(status_code=404, detail="模型不存在")
    result = next((item for item in models if item["id"] == model_id), None)
    if result is None:
        raise HTTPException(status_code=404, detail="模型不存在")

    result["enabled"] = enabled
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
    