#!/bin/bash

echo "🧹 Cleaning up project for Vercel deployment..."

# Remove Docker-related files (not needed for Vercel)
echo "Removing Docker files..."
rm -f api/Dockerfile
rm -f api/DEPLOYMENT.md

# Remove Python cache files
echo "Cleaning Python cache..."
find . -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
find . -name "*.pyc" -delete 2>/dev/null || true

# Remove OS junk files
echo "Cleaning OS files..."
find . -name ".DS_Store" -delete 2>/dev/null || true

# Remove virtual environment if it exists (huge space saver)
echo "Removing Python virtual environment..."
rm -rf api/.venv

# Show final size
echo "📊 Final API directory size:"
du -sh api/

# Show what's left in API directory
echo "📁 API directory contents:"
ls -la api/ | head -20

echo "✅ Cleanup complete! Ready for Vercel deployment."
echo "💡 Next steps:"
echo "   1. Commit these changes"
echo "   2. Deploy to Vercel"
echo "   3. Monitor build logs for any remaining issues"
