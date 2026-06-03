from fastapi import HTTPException
from openai import APIError, APIStatusError, AuthenticationError, RateLimitError


def http_exception_from_llm(exc: Exception) -> HTTPException:
    if isinstance(exc, AuthenticationError):
        return HTTPException(
            status_code=401,
            detail=(
                "Invalid OpenRouter API key. "
                "Set OPENROUTER_API_KEY (sk-or-v1-...) in backend/.env"
            ),
        )
    if isinstance(exc, RateLimitError):
        return HTTPException(
            status_code=429,
            detail="OpenRouter rate limit exceeded. Try again later.",
        )
    if isinstance(exc, APIStatusError):
        message = getattr(exc, "message", None) or str(exc)
        if exc.status_code == 402:
            return HTTPException(
                status_code=402,
                detail="OpenRouter credits required. Add credits at openrouter.ai/credits",
            )
        return HTTPException(
            status_code=503,
            detail=f"OpenRouter error: {message}",
        )
    if isinstance(exc, APIError):
        return HTTPException(
            status_code=503,
            detail=f"LLM service error: {exc.message}",
        )
    if isinstance(exc, ValueError):
        return HTTPException(status_code=503, detail=str(exc))
    raise exc
