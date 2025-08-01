import re
import socket
from flask_cors import CORS

def configure_cors(app):
    """Configure CORS without requiring request context"""
    
    # Production domains
    PRODUCTION_FRONTEND = [
        "https://ai.iconnectgroup.com",
        "https://www.ai.iconnectgroup.com"
    ]
    PRODUCTION_BACKEND = "apiai.iconnectgroup.com"
    
    # Development origins
    DEV_ORIGINS = [
        r"http://localhost(:\d+)?$",
        r"http://127\.0\.0\.1(:\d+)?$",
        r"http://192\.168\.\d+\.\d+(:\d+)?$"
    ]
    
    # Detect environment by hostname
    hostname = socket.gethostname().lower()
    is_production = (
        'prod' in hostname or
        'production' in hostname or
        hostname == PRODUCTION_BACKEND
    )
    
    # Set allowed origins
    allowed_origins = (
        PRODUCTION_FRONTEND + [f"https://{PRODUCTION_BACKEND}"]
        if is_production 
        else DEV_ORIGINS
    )
    
    CORS(app, resources={
        r"/api/*": {
            "origins": allowed_origins,
            "supports_credentials": True,
            "methods": ["GET", "POST", "OPTIONS"],
            "max_age": 86400 if is_production else 10
        }
    })
    
    # Optional: Add environment header
    @app.after_request
    def add_env_header(response):
        response.headers['X-Environment'] = 'production' if is_production else 'development'
        return response