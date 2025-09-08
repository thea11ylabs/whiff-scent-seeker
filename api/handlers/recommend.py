import json
import sys
import os
from urllib.parse import parse_qs

# Add current directory to path for serverless execution
sys.path.insert(0, os.path.dirname(__file__))

try:
    from api.lib.utils.data_manager import get_data_manager
    from api.lib.core.fragrance_operations import get_recommendations
except ImportError:
    # Fallback for different import contexts
    from api.lib.utils.data_manager import get_data_manager
    from api.lib.core.fragrance_operations import get_recommendations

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

def handler(request):
    """Handle recommendation requests."""
    try:
        # CORS handling
        if request.method == 'OPTIONS':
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
        top_n = min(int(request_data.get('top_n', 10)), 50)  # Cap at 50
        commonality = max(1, min(int(request_data.get('commonality', 1)), 3))  # 1-3 range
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
