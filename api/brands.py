import json
import os
import csv
from urllib.parse import parse_qs

def get_query_param(request, param, default=''):
    """Extract query parameter from request"""
    if hasattr(request, 'args') and param in request.args:
        value = request.args[param]
        return value[0] if isinstance(value, list) else value
    elif hasattr(request, 'query') and param in request.query:
        value = request.query[param]
        return value[0] if isinstance(value, list) else value
    elif hasattr(request.url, 'query'):
        parsed = parse_qs(request.url.query)
        if param in parsed:
            return parsed[param][0]
    return default

def load_brands_from_csv(file_path, max_rows=500):
    """Load brands from CSV file efficiently"""
    brands = set()
    try:
        with open(file_path, 'r', encoding='utf-8-sig') as f:
            reader = csv.DictReader(f)
            for i, row in enumerate(reader):
                if i >= max_rows:
                    break
                brand = row.get('by', '').strip()
                if brand and brand.lower() != 'nan':
                    brands.add(brand)
    except Exception as e:
        print(f"Error loading brands from {file_path}: {e}")
    return brands

def filter_brands(brands, query, limit=50):
    """Filter brands by query"""
    if not query:
        return sorted(list(brands))[:limit]
    
    query_lower = query.lower()
    matches = []
    brands_list = list(brands)
    
    # Exact matches first
    for brand in brands_list:
        if brand.lower() == query_lower:
            matches.append(brand)
    
    # Contains matches
    for brand in brands_list:
        if brand.lower() not in [m.lower() for m in matches] and query_lower in brand.lower():
            matches.append(brand)
    
    # Starts with matches
    for brand in brands_list:
        if brand.lower() not in [m.lower() for m in matches] and brand.lower().startswith(query_lower):
            matches.append(brand)
    
    return matches[:limit]

def handler(request):
    """Brands endpoint handler"""
    try:
        # Handle CORS
        if request.method == 'OPTIONS':
            return {
                'statusCode': 200,
                'headers': {
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                },
                'body': ''
            }
        
        # Get query parameters
        search_query = get_query_param(request, 'q', '').strip()
        try:
            limit = min(int(get_query_param(request, 'limit', 50)), 200)
        except (ValueError, TypeError):
            limit = 50
        
        # Load brands from CSV files
        api_dir = os.path.dirname(__file__)
        women_file = os.path.join(api_dir, 'women_sellers_with_full_details_final.csv')
        men_file = os.path.join(api_dir, 'male_sellers_with_full_details_final.csv')
        
        all_brands = set()
        
        if os.path.exists(women_file):
            all_brands.update(load_brands_from_csv(women_file))
        
        if os.path.exists(men_file):
            all_brands.update(load_brands_from_csv(men_file))
        
        if not all_brands:
            return {
                'statusCode': 500,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                },
                'body': json.dumps({'error': 'No brand data found'})
            }
        
        # Filter brands
        filtered_brands = filter_brands(all_brands, search_query, limit)
        
        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            },
            'body': json.dumps({
                'brands': filtered_brands,
                'total': len(filtered_brands),
                'query': search_query if search_query else None
            })
        }
        
    except Exception as e:
        return {
            'statusCode': 500,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
            },
            'body': json.dumps({
                'error': 'Failed to get brands',
                'message': str(e)
            })
        }
