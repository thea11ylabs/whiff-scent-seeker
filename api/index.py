import json
from urllib.parse import parse_qs, urlparse

def handler(request):
    """
    Single gateway function that routes all API requests internally.
    This reduces the Vercel serverless function count to 1.
    """
    # Check for path in query parameters first (from URL rewrites)
    query_params = {}
    if hasattr(request, 'args'):
        query_params = request.args
    elif hasattr(request, 'query'):
        query_params = request.query
    
    # Get path from query parameter or URL
    if 'path' in query_params:
        path = query_params['path']
        if isinstance(path, list):
            path = path[0]
    else:
        # Parse the request path
        path = request.url.path if hasattr(request.url, 'path') else getattr(request, 'path', '')
        
        # Remove /api prefix if present
        if path.startswith('/api'):
            path = path[4:]
        
        # Remove leading slash
        if path.startswith('/'):
            path = path[1:]
        
        # Remove /index if present
        if path.startswith('index'):
            path = path[5:]
            if path.startswith('/'):
                path = path[1:]
    
    method = request.method
    
    try:
        # Route to appropriate handler
        if path == 'health' or path == '':
            from .handlers.health import handler as health_handler
            return health_handler(request)
        
        elif path == 'brands':
            from .handlers.brands import handler as brands_handler
            return brands_handler(request)
        
        elif path == 'recommend':
            from .handlers.recommend import handler as recommend_handler
            return recommend_handler(request)
        
        elif path == 'options':
            from .handlers.options import handler as options_handler
            return options_handler(request)
        
        elif path == 'brand_perfumes':
            from .handlers.brand_perfumes import handler as brand_perfumes_handler
            return brand_perfumes_handler(request)
        
        else:
            # Route not found
            return {
                'statusCode': 404,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                },
                'body': json.dumps({
                    'error': 'Not Found',
                    'message': f'Route "{path}" not found',
                    'available_routes': ['health', 'brands', 'recommend', 'options', 'brand_perfumes'],
                    'debug': {
                        'path': path,
                        'query_params': str(query_params),
                        'method': method
                    }
                })
            }
    
    except Exception as e:
        # Handle any internal errors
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
                'message': str(e),
                'debug': {
                    'path': path,
                    'method': method
                }
            })
        }
