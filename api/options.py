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

def extract_notes_and_accords_from_csv(file_path, max_rows=500):
    """Extract notes and accords from CSV file"""
    notes = set()
    accords = set()
    
    try:
        with open(file_path, 'r', encoding='utf-8-sig') as f:
            reader = csv.DictReader(f)
            for i, row in enumerate(reader):
                if i >= max_rows:
                    break
                
                # Extract notes
                for note_field in ['top_notes', 'middle_notes', 'base_notes']:
                    notes_str = row.get(note_field, '')
                    if notes_str and notes_str.lower() != 'nan':
                        for note in notes_str.split(','):
                            note = note.strip().lower()
                            if note and len(note) > 1:
                                notes.add(note)
                
                # Extract accords
                accords_str = row.get('main_accords', '')
                if accords_str and accords_str.lower() != 'nan':
                    for accord in accords_str.split(','):
                        accord = accord.strip().lower()
                        if accord and len(accord) > 1:
                            accords.add(accord)
    
    except Exception as e:
        print(f"Error extracting from {file_path}: {e}")
    
    return notes, accords

def handler(request):
    """Options endpoint handler"""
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
        
        # Get gender parameter
        gender = get_query_param(request, 'gender', '').lower()
        
        # Load data from CSV files
        api_dir = os.path.dirname(__file__)
        women_file = os.path.join(api_dir, 'women_sellers_with_full_details_final.csv')
        men_file = os.path.join(api_dir, 'male_sellers_with_full_details_final.csv')
        
        all_notes = set()
        all_accords = set()
        
        # Load based on gender preference
        if gender == 'women' and os.path.exists(women_file):
            notes, accords = extract_notes_and_accords_from_csv(women_file)
            all_notes.update(notes)
            all_accords.update(accords)
        elif gender == 'men' and os.path.exists(men_file):
            notes, accords = extract_notes_and_accords_from_csv(men_file)
            all_notes.update(notes)
            all_accords.update(accords)
        else:
            # Load from both files
            if os.path.exists(women_file):
                notes, accords = extract_notes_and_accords_from_csv(women_file, 250)
                all_notes.update(notes)
                all_accords.update(accords)
            
            if os.path.exists(men_file):
                notes, accords = extract_notes_and_accords_from_csv(men_file, 250)
                all_notes.update(notes)
                all_accords.update(accords)
        
        if not all_notes and not all_accords:
            return {
                'statusCode': 500,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                },
                'body': json.dumps({'error': 'No options data found'})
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
                'notes': sorted(list(all_notes)),
                'accords': sorted(list(all_accords))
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
                'error': 'Failed to get options',
                'message': str(e)
            })
        }
