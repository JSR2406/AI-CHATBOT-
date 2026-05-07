<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0D1117,50:1a1f35,100:58A6FF&height=160&section=header&text=AI%20Chatbot&fontSize=40&fontColor=58A6FF&fontAlignY=45&animation=fadeIn"/>

# 🤖 AI Chatbot — Multimodal Conversational AI

**A production-grade multimodal AI chatbot with image generation, video preview, real-time streaming, and Gemini 1.5 Flash backbone — deployed on Vercel.**

[![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://docker.com)
[![Gemini](https://img.shields.io/badge/Gemini%201.5%20Flash-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev)

</div>

---

## 🧠 Overview

This is a **full-stack multimodal AI chatbot** that combines conversational intelligence with image generation and video preview capabilities. Powered by **Google Gemini 1.5 Flash** for LLM responses and **Pollinations AI** for creative media generation, it delivers a rich, interactive AI experience through a modern React interface.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🗣️ **Conversational AI** | Streaming chat powered by Gemini 1.5 Flash |
| 🎨 **Image Generation** | AI-powered image creation via Pollinations API |
| 🎬 **Video Preview** | Dynamic video content integration and preview |
| ⚡ **Real-time Streaming** | Server-sent events for live response streaming |
| 🐳 **Dockerized** | Full Docker Compose setup for dev & production |
| 📱 **Responsive UI** | Modern frontend with mobile-first design |

---

## 🛠️ Tech Stack

### Backend
| Technology | Purpose |
|------------|---------|
| **Python 3.10+** | Core language |
| **FastAPI** | REST API & streaming endpoints |
| **Google Gemini 1.5 Flash** | LLM backbone |
| **Pollinations AI** | Image & media generation |
| **Docker + Uvicorn** | Containerization & ASGI server |

### Frontend
| Technology | Purpose |
|------------|---------|
| **React** | Component-based UI |
| **JavaScript** | Frontend logic |
| **Vercel** | Deployment platform |

---

## 📁 Project Structure

```
AI-CHATBOT-/
├── api/                    # Standalone API utilities
├── backend/                # FastAPI application
│   ├── main.py             # App entry point & routes
│   ├── gemini_handler.py   # Gemini 1.5 Flash integration
│   ├── media_handler.py    # Image/video generation
│   └── requirements.txt
├── frontend/               # React application
│   ├── src/
│   │   ├── components/     # Chat UI components
│   │   └── App.jsx         # Root component
│   └── package.json
├── docker-compose.yml      # Multi-service orchestration
└── vercel.json             # Deployment config
```

---

## 🚀 Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- Docker & Docker Compose
- Google Gemini API Key

### Local Setup

```bash
# Clone the repository
git clone https://github.com/JSR2406/AI-CHATBOT-.git
cd AI-CHATBOT-

# Backend setup
cd backend
pip install -r requirements.txt
echo "GEMINI_API_KEY=your_key_here" > .env
uvicorn main:app --reload --port 8000

# Frontend setup (new terminal)
cd frontend
npm install
npm run dev
```

### Docker Setup

```bash
docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

---

## 🔑 Environment Variables

```env
GEMINI_API_KEY=your_google_gemini_api_key
POLLINATIONS_API_URL=https://image.pollinations.ai
```

---

## 👨‍💻 Author

**Janmejay Singh Rathore**
- 🐙 GitHub: [@JSR2406](https://github.com/JSR2406)
- 💼 LinkedIn: [janmejay-singh-rathore](https://linkedin.com/in/janmejay-singh-rathore)
- 📧 Email: janmejaysingh2406@gmail.com

<div align="center">
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:58A6FF,100:0D1117&height=100&section=footer"/>
</div>
