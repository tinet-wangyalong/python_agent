from app.core.error_codes import ErrorCode


class BusinessException(Exception):
    def __init__(
        self,
        code: ErrorCode,
        message,
        status_code
    ):
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code