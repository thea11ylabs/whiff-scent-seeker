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

def get_brand_perfumes_from_csv(file_path, brand_name, max_rows=100):
    """Get perfumes for a specific brand from CSV file"""
    perfumes = []
    brand_lower = brand_name.lower()
    
    try:
        with open(file_path, 'r', encoding='utf-8-sig') as f:
            reader = csv.DictReader(f)
            for i, row in enumerate(reader):
                if i >= max_rows:
                    break
                
                row_brand = row.get('by', '').strip()
                if row_brand and row_brand.lower() == brand_lower:
                    if row.get('name'):  # Must have a name
                        perfumes.append({
                            'name': row.get('name', ''),
                            'brand': row.get('by', ''),
                            'main_accords': row.get('main_accords', ''),
                            'top_notes': row.get('top_notes', ''),
                            'middle_notes': row.get('middle_notes', ''),
                            'base_notes': row.get('base_notes', ''),
                            'rating': row.get('rating', ''),
                            'longevity': row.get('longevity', ''),
                            'sillage': row.get('sillage', ''),
                            'price': row.get('price', ''),
                            'link': row.get('link', '')
                        })
    
    except Exception as e:
        print(f"Error loading brand perfumes from {file_path}: {e}")
    
    return perfumes

def handler(request):
    """Brand perfumes endpoint handler"""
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
        
        # Get brand parameter
        brand = get_query_param(request, 'brand', '').strip()
        
        if not brand:
            return {
                'statusCode': 400,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                },
                'body': json.dumps({
                    'error': 'Missing brand parameter',
                    'message': 'Brand parameter is required'
                })
            }
        
        # Get limit parameter
        try:
            limit = min(int(get_query_param(request, 'limit', 50)), 100)
        except (ValueError, TypeError):
            limit = 50
        
        # Load perfumes for the brand
        api_dir = os.path.dirname(__file__)
        women_file = os.path.join(api_dir, 'women_sellers_with_full_details_final.csv')
        men_file = os.path.join(api_dir, 'male_sellers_with_full_details_final.csv')
        
        all_perfumes = []
        
        if os.path.exists(women_file):
            all_perfumes.extend(get_brand_perfumes_from_csv(women_file, brand, limit))
        
        if os.path.exists(men_file):
            all_perfumes.extend(get_brand_perfumes_from_csv(men_file, brand, limit))
        
        # Remove duplicates based on perfume name
        seen_names = set()
        unique_perfumes = []
        for perfume in all_perfumes:
            name_key = perfume['name'].lower()
            if name_key not in seen_names:
                seen_names.add(name_key)
                unique_perfumes.append(perfume)
        
        # Limit results
        unique_perfumes = unique_perfumes[:limit]
        
        if not unique_perfumes:
            return {
                'statusCode': 404,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                },
                'body': json.dumps({
                    'error': 'Brand not found',
                    'message': f'No perfumes found for brand: {brand}',
                    'brand': brand,
                    'perfumes': [],
                    'total': 0
                })
            }
        
        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            },
            'body': json.dumps({
                'brand': brand,
                'perfumes': unique_perfumes,
                'total': len(unique_perfumes)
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
                'error': 'Brand perfumes retrieval failed',
                'message': str(e)
            })
        }
