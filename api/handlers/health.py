import json
import sys
import os

# Add current directory to path for serverless execution
sys.path.insert(0, os.path.dirname(__file__))

try:
    from backend.utils.data_manager import get_data_manager
except ImportError:
    # Fallback for different import contexts
    from backend.utils.data_manager import get_data_manager

def handler(request):
    """Handle health check requests."""
    try:
        dm = get_data_manager()
        
        # Get health status from DataManager
        health_status = dm.get_health_status()
        
        status_code = 200 if health_status["status"] == "ok" else 500
        
        return {
            'statusCode': status_code,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            },
            'body': json.dumps(health_status)
        }
    except Exception as e:
        return {
            'statusCode': 500,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            },
            'body': json.dumps({
                'error': 'Internal Server Error',
                'message': str(e)
            })
        }
