import os
import sys

# Add the backend directory to sys.path so 'app' is a top-level module
# This replicates the local behavior where we run uvicorn from the backend folder
sys.path.append(os.path.join(os.path.dirname(__file__), '../backend'))

from app.main import app
