"""
CORS utility for hostname validation
Allows localhost/development testing while restricting production to whiff domains
"""
import os
from urllib.parse import urlparse

def get_allowed_origin(request_origin: str = None) -> str:
    """
    Get the appropriate CORS origin header value based on the request origin.
    
    Allows:
    - localhost (any port) for development/testing
    - 127.0.0.1 (any port) for development/testing  
    - Domains containing 'whiff' for production
    - '*' fallback for development environment
    
    Args:
        request_origin: The Origin header from the request
        
    Returns:
        The origin to set in Access-Control-Allow-Origin header
    """
    # In development, allow everything
    if os.getenv("VERCEL_ENV") != "production":
        return "*"
    
    # If no origin header (like curl), allow it
    if not request_origin:
        return "*"
    
    try:
        parsed = urlparse(request_origin)
        hostname = parsed.hostname
        
        if not hostname:
            return "null"  # Reject invalid origins
        
        hostname_lower = hostname.lower()
        
        # Allow localhost and 127.0.0.1 for testing
        if hostname_lower in ["localhost", "127.0.0.1"]:
            return request_origin
            
        # Allow domains containing 'whiff'
        if "whiff" in hostname_lower:
            return request_origin
            
        # Reject all other domains in production
        return "null"
        
    except Exception:
        # If parsing fails, reject
        return "null"

def set_cors_headers(handler, request_origin: str = None):
    """
    Set appropriate CORS headers on the response handler.
    
    Args:
        handler: The BaseHTTPRequestHandler instance
        request_origin: The Origin header from the request (optional)
    """
    allowed_origin = get_allowed_origin(request_origin)
    
    handler.send_header('Access-Control-Allow-Origin', allowed_origin)
    handler.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    handler.send_header('Access-Control-Allow-Headers', 'Content-Type, Origin, Accept')
    
    # Only allow credentials for specific origins (not wildcard)
    if allowed_origin != "*" and allowed_origin != "null":
        handler.send_header('Access-Control-Allow-Credentials', 'true')
