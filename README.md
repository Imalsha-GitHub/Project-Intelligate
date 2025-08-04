# Project Intelligate - Internal AI Assistant

## Overview

Project Intelligate is ' internal ChatGPT-like AI assistant platform, providing secure, role-based AI assistance for all employees.

## Features (MVP)

- 🔐 Simple email/password authentication with role tagging
- 💬 Clean ChatGPT-like interface with real-time responses
- 📝 Role-specific prompt templates (Perplexity-style)
- 🤖 OpenAI GPT-4o integration
- 📊 Usage logging and basic analytics
- 📚 Static knowledge base upload (PDF/Markdown)
- 👨‍💼 Admin panel for user and role management

## Tech Stack

- **Frontend**: React.js + Tailwind CSS + Vite
- **Backend**: Python FastAPI
- **AI Model**: OpenAI GPT-4o API
- **Database**: SQLite (MVP) / PostgreSQL (production)
- **Authentication**: Custom JWT-based auth
- **Deployment**: Verpes Platform

## Project Structure

```
project-intelligate/
├── frontend/          # React.js frontend
├── backend/           # FastAPI backend
├── docker/           # Docker configuration
├── docs/             # Project documentation
└── scripts/          # Deployment and utility scripts
```

## Quick Start

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

Create `.env` files in both frontend and backend directories based on the `.env.example` templates.

### Azure OpenAI Configuration

To use Azure OpenAI instead of regular OpenAI API, update your `backend/.env` file:

```bash
# Regular OpenAI (default)
OPENAI_API_KEY=your-openai-api-key
USE_AZURE_OPENAI=false

# Azure OpenAI Configuration
AZURE_OPENAI_API_KEY=your-azure-openai-api-key
AZURE_OPENAI_ENDPOINT=https://your-resource-name.openai.azure.com/
AZURE_OPENAI_DEPLOYMENT_NAME=your-gpt-4-deployment-name
AZURE_OPENAI_API_VERSION=2024-02-15-preview
USE_AZURE_OPENAI=true
```

## Deployment

The application is designed to be deployed on the Verpes hosting platform with Docker containers.

## Timeline

- **Week 1**: Backend API, authentication, OpenAI integration, basic UI
- **Week 2**: Prompt templates, knowledge base, admin panel, deployment

## Future Features

- Vector database with semantic search
- Azure AD/SSO integration
- Advanced role-based access control
- Team usage analytics
- Plugin integrations (Jira, Google Docs)

frontend
npm run dev

backend
cd backend

# On Windows (using bash)

source venv/Scripts/activate

# Using uvicorn directly

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Or using Python module

python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
