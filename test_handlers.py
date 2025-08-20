#!/usr/bin/env python3

import sys
import os
import json
from io import BytesIO
from urllib.parse import urlparse

# Add the api directory to the path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'api'))

# Mock HTTP request/response classes for testing
class MockHeaders:
    def __init__(self, headers=None):
        self.headers = headers or {}
    
    def get(self, key, default=None):
        return self.headers.get(key, default)

class MockWFile:
    def __init__(self):
        self.data = BytesIO()
    
    def write(self, data):
        self.data.write(data)
        return len(data)
    
    def getvalue(self):
        return self.data.getvalue()

class MockRFile:
    def __init__(self, data=b''):
        self.data = BytesIO(data)
    
    def read(self, size=-1):
        return self.data.read(size)

class MockRequest:
    def __init__(self, method='GET', path='/', headers=None, body=b''):
        self.command = method
        self.path = path
        self.headers = MockHeaders(headers or {})
        self.rfile = MockRFile(body)
        self.wfile = MockWFile()
        self.response_status = None
        self.response_headers = {}
    
    def send_response(self, code):
        self.response_status = code
    
    def send_header(self, key, value):
        self.response_headers[key] = value
    
    def end_headers(self):
        pass

def test_handler(handler_module, method='GET', path='/', body=None):
    """Test a handler module"""
    print(f"\n🧪 Testing {handler_module.__name__} - {method} {path}")
    
    try:
        # Prepare request
        headers = {}
        request_body = b''
        
        if body:
            request_body = json.dumps(body).encode('utf-8')
            headers['Content-Length'] = str(len(request_body))
        
        # Create mock request
        mock_request = MockRequest(method, path, headers, request_body)
        
        # Create handler instance
        handler_instance = handler_module.handler(mock_request, None, None)
        handler_instance.headers = mock_request.headers
        handler_instance.rfile = mock_request.rfile
        handler_instance.wfile = mock_request.wfile
        handler_instance.path = path
        handler_instance.send_response = mock_request.send_response
        handler_instance.send_header = mock_request.send_header
        handler_instance.end_headers = mock_request.end_headers
        
        # Call the appropriate method
        if method == 'GET':
            handler_instance.do_GET()
        elif method == 'POST':
            handler_instance.do_POST()
        
        # Get response
        response_data = mock_request.wfile.getvalue().decode('utf-8')
        
        print(f"   Status: {mock_request.response_status}")
        print(f"   Headers: {mock_request.response_headers}")
        
        try:
            response_json = json.loads(response_data)
            print(f"   Response: {json.dumps(response_json, indent=2)}")
        except:
            print(f"   Response (raw): {response_data}")
        
        return True
        
    except Exception as e:
        print(f"   ❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

def main():
    print("🚀 Testing HTTP Handlers locally")
    print("=" * 50)
    
    # Test health endpoint
    try:
        import health
        test_handler(health, 'GET', '/api/health')
    except Exception as e:
        print(f"❌ Failed to test health: {e}")
    
    # Test options endpoint
    try:
        import options
        test_handler(options, 'GET', '/api/options?gender=women')
        test_handler(options, 'GET', '/api/options?gender=men')
    except Exception as e:
        print(f"❌ Failed to test options: {e}")
    
    # Test brands endpoint
    try:
        import brands
        test_handler(brands, 'GET', '/api/brands?limit=5')
        test_handler(brands, 'GET', '/api/brands?q=chanel&limit=3')
    except Exception as e:
        print(f"❌ Failed to test brands: {e}")
    
    # Test recommend endpoint
    try:
        import recommend
        test_handler(recommend, 'GET', '/api/recommend')  # Test info endpoint
        test_handler(recommend, 'POST', '/api/recommend', {
            "gender": "women",
            "preferred_accords": ["floral", "fresh"],
            "preferred_notes": ["rose"],
            "top_n": 3
        })
    except Exception as e:
        print(f"❌ Failed to test recommend: {e}")
    
    print("\n✅ Testing completed!")

if __name__ == "__main__":
    main()
