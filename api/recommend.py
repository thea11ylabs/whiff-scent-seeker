import json
import os
import csv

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

def load_perfumes_from_csv(file_path, max_rows=500):
    """Load perfume data from CSV file"""
    perfumes = []
    try:
        with open(file_path, 'r', encoding='utf-8-sig') as f:
            reader = csv.DictReader(f)
            for i, row in enumerate(reader):
                if i >= max_rows:
                    break
                
                # Only include perfumes with essential data
                if row.get('name') and row.get('by') and row.get('main_accords'):
                    perfumes.append(row)
    
    except Exception as e:
        print(f"Error loading perfumes from {file_path}: {e}")
    
    return perfumes

def calculate_perfume_score(perfume, preferred_notes, preferred_accords):
    """Calculate recommendation score for a perfume"""
    score = 0
    
    # Score based on preferred notes
    for note_field in ['top_notes', 'middle_notes', 'base_notes']:
        notes_str = perfume.get(note_field, '')
        if notes_str and notes_str.lower() != 'nan':
            row_notes = [n.strip().lower() for n in notes_str.split(',')]
            for pref_note in preferred_notes:
                if pref_note.lower() in row_notes:
                    if note_field == 'top_notes':
                        score += 3  # Top notes are most important
                    elif note_field == 'middle_notes':
                        score += 2
                    else:  # base_notes
                        score += 1
    
    # Score based on preferred accords (most important)
    accords_str = perfume.get('main_accords', '')
    if accords_str and accords_str.lower() != 'nan':
        row_accords = [a.strip().lower() for a in accords_str.split(',')]
        for pref_accord in preferred_accords:
            if pref_accord.lower() in row_accords:
                score += 5  # Accords are very important
    
    return score

def get_recommendations(perfumes, preferred_notes, preferred_accords, top_n=10):
    """Get perfume recommendations based on preferences"""
    scored_perfumes = []
    
    for perfume in perfumes:
        score = calculate_perfume_score(perfume, preferred_notes, preferred_accords)
        
        if score > 0:  # Only include perfumes with some matching criteria
            scored_perfumes.append({
                'name': perfume.get('name', ''),
                'brand': perfume.get('by', ''),
                'main_accords': perfume.get('main_accords', ''),
                'top_notes': perfume.get('top_notes', ''),
                'middle_notes': perfume.get('middle_notes', ''),
                'base_notes': perfume.get('base_notes', ''),
                'rating': perfume.get('rating', ''),
                'longevity': perfume.get('longevity', ''),
                'sillage': perfume.get('sillage', ''),
                'score': score
            })
    
    # Sort by score (descending) and return top N
    scored_perfumes.sort(key=lambda x: x['score'], reverse=True)
    return scored_perfumes[:top_n]

def handler(request):
    """Recommend endpoint handler"""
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
        
        # Only allow POST requests
        if request.method != 'POST':
            return {
                'statusCode': 405,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                },
                'body': json.dumps({'error': 'Method not allowed. Use POST.'})
            }
        
        # Get request data
        request_data = get_request_json(request)
        
        preferred_notes = request_data.get('preferred_notes', [])
        preferred_accords = request_data.get('preferred_accords', [])
        gender = request_data.get('gender', 'unisex').lower()
        top_n = min(int(request_data.get('top_n', 10)), 20)  # Limit to 20 max
        
        # Validate input
        if not preferred_notes and not preferred_accords:
            return {
                'statusCode': 400,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                },
                'body': json.dumps({
                    'error': 'At least one of preferred_notes or preferred_accords must be provided'
                })
            }
        
        # Load perfume data
        api_dir = os.path.dirname(__file__)
        women_file = os.path.join(api_dir, 'women_sellers_with_full_details_final.csv')
        men_file = os.path.join(api_dir, 'male_sellers_with_full_details_final.csv')
        
        perfumes = []
        
        if gender == 'women' and os.path.exists(women_file):
            perfumes = load_perfumes_from_csv(women_file)
        elif gender == 'men' and os.path.exists(men_file):
            perfumes = load_perfumes_from_csv(men_file)
        else:
            # Load from both files for unisex
            if os.path.exists(women_file):
                perfumes.extend(load_perfumes_from_csv(women_file, 250))
            if os.path.exists(men_file):
                perfumes.extend(load_perfumes_from_csv(men_file, 250))
        
        if not perfumes:
            return {
                'statusCode': 500,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                },
                'body': json.dumps({'error': 'No perfume data found'})
            }
        
        # Get recommendations
        recommendations = get_recommendations(perfumes, preferred_notes, preferred_accords, top_n)
        
        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            },
            'body': json.dumps({
                'recommendations': recommendations,
                'total': len(recommendations),
                'parameters': {
                    'preferred_notes': preferred_notes,
                    'preferred_accords': preferred_accords,
                    'gender': gender,
                    'top_n': top_n
                }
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
                'error': 'Recommendation failed',
                'message': str(e)
            })
        }
