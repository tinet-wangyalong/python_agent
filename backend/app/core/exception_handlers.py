from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.error_codes import ErrorCode
from app.core.exceptions import BusinessException
from app.schemas.common import ApiResponse


def register_exception_handlers(app: FastAPI):

    @app.exception_handler(BusinessException)
    async def business_exception_handler(
        request: Request,
        exc: BusinessException
    ):
        return JSONResponse(
            status_code=exc.status_code,
            content=ApiResponse(
                code=exc.code,
                message=exc.message,
                data=None
            ).model_dump(mode="json")
        )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        request: Request,
        exc: RequestValidationError
    ):
        errors = [
            {
                "loc": list(error["loc"]),
                "msg": error["msg"],
                "type": error["type"]
            }
            for error in exc.errors()
        ]

        return JSONResponse(
            status_code=422,
            content=ApiResponse(
                code=ErrorCode.VALIDATION_ERROR,
                message="请求参数校验失败",
                data=errors
            ).model_dump(mode="json")
        )