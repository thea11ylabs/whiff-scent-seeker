import json
import os
import sys
import pandas as pd
from urllib.parse import parse_qs, urlparse
from typing import Dict, List, Optional, Any

# Add project root to path
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

# Import backend modules
try:
    from backend.utils.data_manager import get_data_manager
    from backend.core.fragrance_operations import get_recommendations, filter_brands_by_query
except ImportError as e:
    print(f"Import error: {e}")
    # Fallback imports for debugging
    pass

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

def get_request_json(request):
    """Extract JSON body from request"""
    try:
        if hasattr(request, 'json') and request.json:
            return request.json
        elif hasattr(request, 'data'):
            if isinstance(request.data, bytes):
                return json.loads(request.data.decode('utf-8'))
            elif isinstance(request.data, str):
                return json.loads(request.data)
            return request.data
        elif hasattr(request, 'body'):
            if isinstance(request.body, bytes):
                return json.loads(request.body.decode('utf-8'))
            elif isinstance(request.body, str):
                return json.loads(request.body)
        return {}
    except Exception:
        return {}

def handle_health(request):
    """Handle health check requests."""
    try:
        dm = get_data_manager()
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

def handle_brands(request):
    """Handle brands requests."""
    try:
        dm = get_data_manager()
        
        # Extract parameters
        search_query = get_query_param(request, 'q', '').strip()
        try:
            limit = min(int(get_query_param(request, 'limit', 50)), 200)
        except (ValueError, TypeError):
            limit = 50
        
        # Get all brands from DataManager
        all_brands = dm.get_all_brands()
        
        # Filter using shared business logic
        filtered_brands = filter_brands_by_query(all_brands, search_query, limit)
        
        response = {
            "brands": filtered_brands,
            "total": len(filtered_brands),
            "query": search_query if search_query else None
        }
        
        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            },
            'body': json.dumps(response)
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
                'error': 'Brand search failed',
                'message': str(e)
            })
        }

def handle_options(request):
    """Handle options requests."""
    try:
        dm = get_data_manager()
        
        # Extract gender parameter
        gender = get_query_param(request, 'gender', '').lower()
        
        # Extract notes and accords from data
        def extract_notes_and_accords(df):
            all_notes = set()
            all_accords = set()
            
            # Extract notes from note columns
            note_columns = ['top_notes', 'middle_notes', 'base_notes']
            for col in note_columns:
                if col in df.columns:
                    for val in df[col].astype(str).fillna(""):
                        if val and val != "nan":
                            for token in val.split(","):
                                tok = token.strip().lower()
                                if tok and len(tok) > 1:
                                    all_notes.add(tok)
            
            # Extract accords from main_accords column
            if 'main_accords' in df.columns:
                for val in df['main_accords'].astype(str).fillna(""):
                    if val and val != "nan":
                        for token in val.split(","):
                            tok = token.strip().lower()
                            if tok and len(tok) > 1:
                                all_accords.add(tok)
            
            return sorted(all_notes), sorted(all_accords)
        
        # Get options based on gender
        if gender == 'women':
            df = dm.get_dataframe('women')
            notes, accords = extract_notes_and_accords(df)
            options = {'notes': notes, 'accords': accords}
        elif gender == 'men':
            df = dm.get_dataframe('men')
            notes, accords = extract_notes_and_accords(df)
            options = {'notes': notes, 'accords': accords}
        else:
            # Return combined options if no gender specified
            women_df = dm.get_dataframe('women')
            men_df = dm.get_dataframe('men')
            
            women_notes, women_accords = extract_notes_and_accords(women_df)
            men_notes, men_accords = extract_notes_and_accords(men_df)
            
            # Combine and deduplicate
            combined_notes = sorted(set(women_notes + men_notes))
            combined_accords = sorted(set(women_accords + men_accords))
            
            options = {
                'notes': combined_notes,
                'accords': combined_accords
            }
        
        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            },
            'body': json.dumps(options)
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
                'error': 'Options retrieval failed',
                'message': str(e)
            })
        }

def handle_recommend(request):
    """Handle recommendation requests."""
    try:
        if request.method != 'POST':
            return {
                'statusCode': 405,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                },
                'body': json.dumps({'error': 'Method not allowed'})
            }
        
        dm = get_data_manager()
        
        # Get request body
        request_data = get_request_json(request)
        
        # Extract parameters with defaults
        preferred_notes = request_data.get('preferred_notes', [])
        preferred_accords = request_data.get('preferred_accords', [])
        dry_down_notes = request_data.get('dry_down_notes', [])
        gender = request_data.get('gender', 'unisex').lower()
        top_n = min(int(request_data.get('top_n', 10)), 50)
        commonality = max(1, min(int(request_data.get('commonality', 1)), 3))
        longevity_filter = request_data.get('longevity_filter', 'any').lower()
        
        # Validate inputs
        if not any([preferred_notes, preferred_accords, dry_down_notes]):
            return {
                'statusCode': 400,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                },
                'body': json.dumps({
                    'error': 'Invalid request',
                    'message': 'At least one of preferred_notes, preferred_accords, or dry_down_notes must be provided'
                })
            }
        
        # Get appropriate dataset and mapping
        mapping = dm.get_mapping()
        
        if gender == 'women':
            df = dm.get_dataframe('women')
        elif gender == 'men':
            df = dm.get_dataframe('men')
        else:
            # Combined approach for unisex
            women_df = dm.get_dataframe('women')
            men_df = dm.get_dataframe('men')
            
            # Get recommendations from both datasets
            women_recs = get_recommendations(
                preferred_notes, preferred_accords, dry_down_notes,
                women_df, mapping, top_n//2, commonality, longevity_filter
            )
            men_recs = get_recommendations(
                preferred_notes, preferred_accords, dry_down_notes,
                men_df, mapping, top_n//2, commonality, longevity_filter
            )
            
            # Combine and return
            all_recommendations = women_recs + men_recs
            # Sort by score if available
            if all_recommendations and 'score' in all_recommendations[0]:
                all_recommendations.sort(key=lambda x: x.get('score', 0), reverse=True)
            
            result = {
                'recommendations': all_recommendations[:top_n],
                'total': len(all_recommendations[:top_n]),
                'parameters': {
                    'preferred_notes': preferred_notes,
                    'preferred_accords': preferred_accords,
                    'dry_down_notes': dry_down_notes,
                    'gender': gender,
                    'top_n': top_n,
                    'commonality': commonality,
                    'longevity_filter': longevity_filter
                }
            }
            
            return {
                'statusCode': 200,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                },
                'body': json.dumps(result)
            }
        
        # Get recommendations for single gender
        recommendations = get_recommendations(
            preferred_notes, preferred_accords, dry_down_notes,
            df, mapping, top_n, commonality, longevity_filter
        )
        
        result = {
            'recommendations': recommendations,
            'total': len(recommendations),
            'parameters': {
                'preferred_notes': preferred_notes,
                'preferred_accords': preferred_accords,
                'dry_down_notes': dry_down_notes,
                'gender': gender,
                'top_n': top_n,
                'commonality': commonality,
                'longevity_filter': longevity_filter
            }
        }
        
        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            },
            'body': json.dumps(result)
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
                'error': 'Recommendation failed',
                'message': str(e)
            })
        }

def handle_brand_perfumes(request):
    """Handle brand perfumes requests."""
    try:
        dm = get_data_manager()
        
        # Extract parameters
        brand = get_query_param(request, 'brand', '').strip()
        if not brand:
            return {
                'statusCode': 400,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                },
                'body': json.dumps({
                    'error': 'Missing brand parameter',
                    'message': 'Brand parameter is required'
                })
            }
        
        try:
            limit = min(int(get_query_param(request, 'limit', 50)), 200)
        except (ValueError, TypeError):
            limit = 50
        
        # Get perfumes for the brand
        perfumes = dm.get_brand_perfumes(brand, limit)
        
        if not perfumes:
            return {
                'statusCode': 404,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                },
                'body': json.dumps({
                    'error': 'Brand not found',
                    'message': f'No perfumes found for brand: {brand}',
                    'brand': brand,
                    'perfumes': [],
                    'total': 0
                })
            }
        
        response = {
            'brand': brand,
            'perfumes': perfumes,
            'total': len(perfumes)
        }
        
        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            },
            'body': json.dumps(response)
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
                'error': 'Brand perfumes retrieval failed',
                'message': str(e)
            })
        }

def handler(request):
    """Single gateway function that routes all API requests internally."""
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
        # CORS handling
        if method == 'OPTIONS':
            return {
                'statusCode': 200,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                },
                'body': ''
            }
        
        # Route to appropriate handler
        if path == 'test':
            return {
                'statusCode': 200,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                },
                'body': json.dumps({
                    'message': 'Gateway function is working!',
                    'path': path,
                    'method': method,
                    'timestamp': str(os.getcwd())
                })
            }
        elif path == 'health' or path == '':
            return handle_health(request)
        elif path == 'brands':
            return handle_brands(request)
        elif path == 'recommend':
            return handle_recommend(request)
        elif path == 'options':
            return handle_options(request)
        elif path == 'brand_perfumes':
            return handle_brand_perfumes(request)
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
