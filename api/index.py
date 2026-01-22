import os
import sys

# Add the parent directory (root) to sys.path so we can import 'backend'
# Vercel places the function in /var/task/api/index.py (usually), 
# so '..' is the root of the project.
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))

# Import the FastAPI app
# We assume the user's structure is backend/app/main.py
# So the package is backend.app.main
from backend.app.main import app
