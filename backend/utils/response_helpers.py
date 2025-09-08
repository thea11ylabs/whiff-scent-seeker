"""
Response Helpers for Whiff API

Provides consistent response formatting, error handling, and CORS
for both FastAPI and serverless functions.
"""

import json
import os
from typing import Dict, Any, Optional
from http.server import BaseHTTPRequestHandler

try:
    from .cors import set_cors_headers
    from .logger import setup_logger
    logger = setup_logger("response_helpers")
except ImportError:
    # Fallback for serverless functions
    def set_cors_headers(handler, origin=None):
        handler.send_header('Access-Control-Allow-Origin', '*')
        handler.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        handler.send_header('Access-Control-Allow-Headers', 'Content-Type')
    
    import logging
    logger = logging.getLogger("response_helpers")


def send_json_response(
    handler: BaseHTTPRequestHandler, 
    data: Dict[str, Any], 
    status_code: int = 200
) -> None:
    """Send a JSON response with proper CORS headers."""
    origin = handler.headers.get('Origin')
    
    handler.send_response(status_code)
    handler.send_header('Content-Type', 'application/json')
    set_cors_headers(handler, origin)
    handler.end_headers()
    
    handler.wfile.write(json.dumps(data).encode('utf-8'))


def send_error_response(
    handler: BaseHTTPRequestHandler,
    error_message: str,
    status_code: int = 500,
    details: Optional[Dict[str, Any]] = None
) -> None:
    """Send a standardized error response."""
    error_data = {
        "error": error_message,
        "status_code": status_code
    }
    
    if details:
        error_data.update(details)
    
    logger.error(f"Error response: {error_message} (status: {status_code})")
    send_json_response(handler, error_data, status_code)


def send_options_response(handler: BaseHTTPRequestHandler) -> None:
    """Send a standardized OPTIONS response for CORS preflight."""
    origin = handler.headers.get('Origin')
    
    handler.send_response(200)
    set_cors_headers(handler, origin)
    handler.end_headers()


def validate_request_data(request_data: Dict[str, Any], required_fields: list) -> Optional[str]:
    """Validate request data has required fields. Returns error message if invalid."""
    for field in required_fields:
        if field not in request_data:
            return f"Missing required field: {field}"
    return None


def get_query_param(handler: BaseHTTPRequestHandler, param_name: str, default: Any = None) -> Any:
    """Extract query parameter from request path."""
    from urllib.parse import urlparse, parse_qs
    
    parsed_url = urlparse(handler.path)
    query_params = parse_qs(parsed_url.query)
    
    values = query_params.get(param_name, [default] if default is not None else [''])
    return values[0] if values else default


def parse_request_body(handler: BaseHTTPRequestHandler) -> Dict[str, Any]:
    """Parse JSON request body. Raises ValueError if invalid JSON."""
    content_length = int(handler.headers.get('Content-Length', 0))
    if content_length == 0:
        return {}
    
    post_data = handler.rfile.read(content_length)
    return json.loads(post_data.decode('utf-8'))


def create_success_response(data: Dict[str, Any], message: Optional[str] = None) -> Dict[str, Any]:
    """Create a standardized success response format."""
    response = {"success": True}
    response.update(data)
    
    if message:
        response["message"] = message
    
    return response


def create_paginated_response(
    items: list,
    total: int,
    page: int = 1,
    limit: int = 50,
    query: Optional[str] = None
) -> Dict[str, Any]:
    """Create a standardized paginated response."""
    return {
        "items": items,
        "pagination": {
            "total": total,
            "page": page,
            "limit": limit,
            "returned": len(items)
        },
        "query": query
    }


# Standard error responses for common scenarios
def brands_error_response(error: str, query: Optional[str] = None) -> Dict[str, Any]:
    """Standard error response for brands endpoints."""
    return {
        "error": error,
        "brands": [],
        "total": 0,
        "query": query
    }


def perfumes_error_response(error: str, brand: str = "") -> Dict[str, Any]:
    """Standard error response for perfume endpoints."""
    return {
        "error": error,
        "brand": brand,
        "perfumes": [],
        "total": 0,
        "returned": 0
    }


def recommend_error_response(error: str, gender: str = "women") -> Dict[str, Any]:
    """Standard error response for recommendation endpoints."""
    return {
        "error": error,
        "gender": gender,
        "results": []
    }


def options_error_response(error: str, gender: str = "women") -> Dict[str, Any]:
    """Standard error response for options endpoints."""
    return {
        "error": error,
        "gender": gender,
        "accords": [],
        "notes": [],
        "perfume_names": []
    }


def health_error_response(error: str) -> Dict[str, Any]:
    """Standard error response for health check endpoints."""
    return {
        "status": "error",
        "message": error,
        "data_loaded": False,
        "mapping_loaded": False
    }


def is_production() -> bool:
    """Check if running in production environment."""
    return os.getenv("VERCEL_ENV") == "production"


def should_include_debug_info() -> bool:
    """Check if debug information should be included in responses."""
    return not is_production()


def clean_debug_scores(result: Dict[str, Any]) -> Dict[str, Any]:
    """Remove debug scores in production."""
    if is_production():
        result.pop("score_accord", None)
        result.pop("score_notes", None)
    return result
