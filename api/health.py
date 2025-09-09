import json
import os

def handler(request):
    """Health check endpoint"""
    try:
        # Check if CSV files exist
        api_dir = os.path.dirname(__file__)
        women_file = os.path.join(api_dir, 'women_sellers_with_full_details_final.csv')
        men_file = os.path.join(api_dir, 'male_sellers_with_full_details_final.csv')
        
        files_exist = {
            'women_data': os.path.exists(women_file),
            'men_data': os.path.exists(men_file)
        }
        
        status = 'ok' if any(files_exist.values()) else 'error'
        
        return {
            'statusCode': 200 if status == 'ok' else 500,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            },
            'body': json.dumps({
                'status': status,
                'message': 'API is working' if status == 'ok' else 'Data files missing',
                'data_files': files_exist
            })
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
                'status': 'error',
                'message': str(e)
            })
        }
