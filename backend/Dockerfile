FROM python:3.11-slim
WORKDIR /app
COPY requirements-local.txt .
RUN pip install --no-cache-dir -r requirements-local.txt && useradd --create-home demo
COPY app ./app
ENV CHATBOT_MODE=local_demo
USER demo
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
