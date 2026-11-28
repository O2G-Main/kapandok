from http import HTTPStatus

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException

ERROR_CODES = {
    400: "BAD_REQUEST",
    401: "UNAUTHENTICATED",
    403: "FORBIDDEN",
    404: "NOT_FOUND",
    409: "CONFLICT",
    422: "VALIDATION",
    500: "INTERNAL",
}


def install_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(HTTPException)
    async def http_error(_request: Request, exc: HTTPException) -> JSONResponse:
        return JSONResponse(
            {"error": {
                "code": ERROR_CODES.get(exc.status_code, "HTTP_ERROR"),
                "message": exc.detail if isinstance(exc.detail, str) else HTTPStatus(exc.status_code).phrase,
            }},
            status_code=exc.status_code,
            headers=exc.headers,
        )

    @app.exception_handler(RequestValidationError)
    async def validation_error(_request: Request, exc: RequestValidationError) -> JSONResponse:
        error = exc.errors()[0]
        payload = {"code": "VALIDATION", "message": "Periksa kembali isian permintaan."}
        if len(error["loc"]) > 1:
            payload["field"] = ".".join(map(str, error["loc"][1:]))
        return JSONResponse({"error": payload}, status_code=422)

    @app.exception_handler(Exception)
    async def internal_error(_request: Request, _exc: Exception) -> JSONResponse:
        return JSONResponse(
            {"error": {"code": "INTERNAL", "message": "Terjadi galat pada server."}},
            status_code=500,
        )
