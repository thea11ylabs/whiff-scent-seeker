# Syntax: Dockerfile for Vercel Docker deployment of FastAPI backend
FROM python:3.11-slim

# Prevents Python from writing pyc files and buffering stdout/stderr
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# Install system deps that are helpful for scientific Python wheels and runtime
# - libgomp1: OpenMP runtime used by numpy/scikit-learn wheels
# - build-essential: basic build tools (some wheels may still need them at install time)
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
       libgomp1 build-essential \
    && rm -rf /var/lib/apt/lists/*

# Setup workdir
WORKDIR /app

# Copy only requirements first for better caching
COPY backend/requirements.txt ./backend/requirements.txt

# Upgrade pip and install requirements
RUN python -m pip install --upgrade pip \
    && pip install --no-cache-dir -r backend/requirements.txt

# Copy backend application code
COPY backend/ ./backend/

# Copy CSV datasets into the image root so _csv_path can discover them
COPY women_sellers_with_full_details_final.csv ./
COPY male_sellers_with_full_details_final.csv ./

# Expose default port (Vercel will set PORT env var at runtime)
EXPOSE 8000

# Default command: run uvicorn using the PORT env var when provided
# Using sh -c to allow ${PORT:-8000} expansion
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
