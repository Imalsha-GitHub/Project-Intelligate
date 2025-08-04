#!/bin/bash

# Project Intelligate Setup Script
echo "🚀 Setting up Project Intelligate..."

# Check if .env files exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "⚠️  Please edit .env file with your OpenAI API key and other settings"
fi

if [ ! -f backend/.env ]; then
    echo "📝 Creating backend .env file from template..."
    cp backend/.env.example backend/.env
    echo "⚠️  Please edit backend/.env file with your settings"
fi

if [ ! -f frontend/.env ]; then
    echo "📝 Creating frontend .env file from template..."
    cp frontend/.env.example frontend/.env
fi

# Backend setup
echo "🔧 Setting up backend..."
cd backend

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "📦 Creating Python virtual environment..."
    python -m venv venv
fi

# Activate virtual environment
echo "🔌 Activating virtual environment..."
source venv/bin/activate  # Linux/Mac
# On Windows: venv\Scripts\activate

# Install dependencies
echo "📦 Installing Python dependencies..."
pip install -r requirements.txt

echo "✅ Backend setup complete!"

# Frontend setup
echo "🔧 Setting up frontend..."
cd ../frontend

# Install dependencies
echo "📦 Installing Node.js dependencies..."
npm install

echo "✅ Frontend setup complete!"

cd ..

echo "🎉 Project Intelligate setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. Edit .env files with your API keys and settings"
echo "2. Start the backend: cd backend && source venv/bin/activate && uvicorn app.main:app --reload"
echo "3. Start the frontend: cd frontend && npm run dev"
echo ""
echo "🐋 Or use Docker:"
echo "   docker-compose up --build"
echo ""
echo "📖 Access the application at http://localhost:3000"
echo "📊 API documentation at http://localhost:8000/docs"
