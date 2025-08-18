# Whiff Backend API

Enhanced FastAPI backend for the Whiff fragrance recommendation system.

## Features

✅ **Longevity Filtering**: Filter by fragrance concentration (EDT, EDP, Extrait)  
✅ **Price Range Filtering**: Filter by budget, mid-range, or luxury categories  
✅ **Perfume Names API**: Full list of perfume names for search functionality  
✅ **Owned Perfumes Flow**: Alternative recommendation based on owned perfumes  
✅ **Enhanced Filtering**: Exclude perfumes, specific perfume search  
✅ **Fragrantica Links**: Auto-generated perfume links  

## Quick Start

1. **Activate the virtual environment:**
   ```bash
   cd backend
   source .venv/bin/activate
   ```

2. **Install dependencies (if needed):**
   ```bash
   pip install -r requirements.txt
   ```

3. **Start the server:**
   ```bash
   python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```

4. **Test the backend:**
   ```bash
   cd ..
   python test_backend.py
   ```

## API Endpoints

### Health Check
```
GET /health
```

### Get Options
```
GET /options?gender=women
```
Returns accords, notes, and perfume names for the specified gender.

### Get Recommendations
```
POST /recommend
```

**Request Body:**
```json
{
  "gender": "women",
  "preferred_accords": ["citrus", "floral"],
  "preferred_notes": ["bergamot", "jasmine"],
  "dry_down_notes": ["vanilla"],
  "commonality": 3,
  "longevity": "edp",
  "price_range": "mid-range",
  "top_n": 5,
  "owned_perfumes": [],
  "exclude_perfumes": []
}
```

## Price Categories

- **budget**: Lower-rated or less expensive brands
- **mid-range**: Popular designer brands (Versace, Armani, Chanel, etc.)
- **luxury**: Premium brands (Tom Ford, Creed, Byredo, etc.) or highly-rated fragrances

## Longevity Options

- **any**: No filtering by concentration
- **edt**: Eau de Toilette (2-4 hours)
- **edp**: Eau de Parfum (4-8 hours)
- **extrait**: Extrait de Parfum (8+ hours)

## Data Files Required

- `women_sellers_with_full_details_final.csv`
- `male_sellers_with_full_details_final.csv`

These should be in the project root directory.
