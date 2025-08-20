# Vercel Deployment Guide

## Deployment Setup

The API is configured for deployment on Vercel with the following structure:

### Files Required for Deployment

1. **CSV Data Files** (now in `/api` directory):
   - `women_sellers_with_full_details_final.csv`
   - `male_sellers_with_full_details_final.csv`

2. **Configuration Files**:
   - `vercel.json` - Vercel deployment configuration
   - `requirements.txt` - Python dependencies
   - `main.py` - FastAPI application

### Deployment Steps

1. **Commit all changes** including CSV files:
   ```bash
   git add .
   git commit -m "Prepare for Vercel deployment"
   git push origin main
   ```

2. **Deploy to Vercel**:
   - Connect your GitHub repository to Vercel
   - Set the **Root Directory** to `api`
   - Vercel will automatically detect the Python project and deploy

3. **Environment Variables**:
   - No environment variables are required
   - Vercel automatically sets `VERCEL_ENV` which the API uses to hide debug scores

### File Structure for Deployment

```
/api
├── main.py                                    # Main FastAPI application
├── vercel.json                               # Vercel configuration
├── requirements.txt                          # Python dependencies
├── women_sellers_with_full_details_final.csv # Women's fragrance data
├── male_sellers_with_full_details_final.csv  # Men's fragrance data
├── app/
│   ├── recommender/
│   │   ├── fragrance_recommender.py         # Core recommendation logic
│   │   └── relational_mapping.py            # Accord mappings
│   └── ...
└── ...
```

### Production Features

- **Debug scores hidden**: When `VERCEL_ENV` is set, `score_accord` and `score_notes` are excluded from responses
- **Clean logging**: Console logs are removed for production
- **Proper CORS**: Configured for frontend deployment
- **FragranceNet links**: Primary links use FragranceNet URLs with Parfumo fallback

### Testing Deployment

After deployment, test these endpoints:
- `GET /health` - Check if data loaded successfully
- `GET /options?gender=women` - Test options endpoint
- `POST /recommend` - Test recommendation functionality

### Troubleshooting

1. **CSV files not found**: Ensure CSV files are committed to git in the `/api` directory
2. **Import errors**: Check that all dependencies are listed in `requirements.txt`
3. **Memory issues**: Large CSV files may cause memory issues; consider optimizing data loading
