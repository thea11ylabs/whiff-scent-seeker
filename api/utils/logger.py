"""
Logging configuration for backend APIs
Uses Python's logging module with appropriate levels for production
"""
import logging
import os

def setup_logger(name: str = __name__):
    """Setup logger with appropriate level based on environment"""
    logger = logging.getLogger(name)
    
    # Only configure if not already configured
    if not logger.handlers:
        handler = logging.StreamHandler()
        formatter = logging.Formatter('%(name)s - %(levelname)s - %(message)s')
        handler.setFormatter(formatter)
        logger.addHandler(handler)
        
        # Set level based on environment
        if os.getenv("VERCEL_ENV") == "production":
            logger.setLevel(logging.WARNING)  # Only warnings and errors in production
        else:
            logger.setLevel(logging.DEBUG)    # Full logging in development
            
        # Prevent duplicate logs
        logger.propagate = False
    
    return logger
