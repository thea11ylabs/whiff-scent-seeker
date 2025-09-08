import json
import sys
import os
from urllib.parse import parse_qs

# Add current directory to path for serverless execution
sys.path.insert(0, os.path.dirname(__file__))

try:
    from api.lib.utils.data_manager import get_data_manager
except ImportError:
    # Fallback for different import contexts
    from api.lib.utils.data_manager import get_data_manager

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

def handler(request):
    """Handle options requests."""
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
        
        dm = get_data_manager()
        
        # Extract gender parameter
        gender = get_query_param(request, 'gender', '').lower()
        
        # Extract notes and accords from data
        def extract_notes_and_accords(df):
            """Extract unique notes and accords from dataframe"""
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
