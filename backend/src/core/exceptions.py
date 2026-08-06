from fastapi import HTTPException

class ApiException(HTTPException):
    def __init__(self, status_code: int, detail: str):
        super().__init__(status_code=status_code, detail=detail)

class ResourceNotFound(ApiException):
    def __init__(self, resource_type: str, resource_id: str):
        super().__init__(status_code=404, detail=f"{resource_type} with ID {resource_id} not found")

class AuthorizationError(ApiException):
    def __init__(self):
        super().__init__(status_code=403, detail="Insufficient permissions")

class ValidationError(ApiException):
    def __init__(self, detail: str):
        super().__init__(status_code=400, detail=detail)

class AuthenticationError(ApiException):
    def __init__(self):
        super().__init__(status_code=401, detail="Invalid authentication credentials")