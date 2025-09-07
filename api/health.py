import sys
import os
from http.server import BaseHTTPRequestHandler

# Add current directory to path for serverless execution
sys.path.insert(0, os.path.dirname(__file__))

try:
    from utils.data_manager import get_data_manager
    from utils.response_helpers import send_json_response
    from models.api_models import HealthResponse
except ImportError:
    # Fallback for serverless
    from .utils.data_manager import get_data_manager
    from .utils.response_helpers import send_json_response
    from .models.api_models import HealthResponse


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        """Handle health check requests."""
        dm = get_data_manager()
        
        # Get health status from DataManager
        health_status = dm.get_health_status()
        
        status_code = 200 if health_status["status"] == "ok" else 500
        
        send_json_response(self, health_status, status_code)
