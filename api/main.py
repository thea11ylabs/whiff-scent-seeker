import sys
import os

# Add the project root to Python path so we can import our backend modules
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

# Add the backend directory to the path as well
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'backend'))

try:
    # Try importing from the backend app
    from app.main import app
except ImportError:
    # Fallback import path
    from backend.app.main import app

from mangum import Mangum

# Create the Mangum handler for Vercel
handler = Mangum(app, lifespan="off")
