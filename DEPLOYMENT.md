# Whiff Scent Seeker - Deployment Guide

This project is configured for deployment on Vercel with both a React frontend and Python FastAPI backend.

## Architecture

- **Frontend**: React + TypeScript + Vite (builds to `dist/`)
- **Backend**: FastAPI Python serverless functions (in `api/` directory)
- **Data**: CSV files in the project root
- **API Endpoints**: Accessible at `/api/*` in production

## Deployment Steps

1. **Install Vercel CLI** (if not already installed):
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**:
   ```bash
   vercel login
   ```

3. **Deploy**:
   ```bash
   vercel
   ```
   - Choose "Yes" to set up and deploy
   - Select your team (or personal account)
   - Follow the prompts

## Configuration Files

### vercel.json
- Configures both frontend build and Python serverless functions
- Routes `/api/*` requests to the Python backend
- Routes everything else to the React SPA

### Environment Variables
- **Local Development**: Uses `.env.local` with `VITE_API_BASE=http://localhost:8000`
- **Production**: Uses `.env` with `VITE_API_BASE=/api`

### API Structure
- `api/main.py`: Vercel serverless function entry point
- `api/requirements.txt`: Python dependencies for serverless functions
- Backend code in `backend/` is imported by the API functions

## Data Files
The following CSV files are required and are included in the deployment:
- `women_sellers_with_full_details_final.csv`
- `male_sellers_with_full_details_final.csv`

## Local Development

**Frontend**:
```bash
npm install
npm run dev
```

**Backend** (separate terminal):
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

## Production URLs

After deployment, your app will be available at:
- **Frontend**: `https://your-project.vercel.app`
- **API**: `https://your-project.vercel.app/api/health` (health check)
- **Quiz**: `https://your-project.vercel.app/quiz`

## Troubleshooting

- **API Import Errors**: The backend uses fallback imports to work in both local and serverless environments
- **CSV Files**: Make sure the CSV data files are not ignored in `.vercelignore`
- **CORS**: The backend is configured to allow all origins (`*`) - consider restricting this for production
