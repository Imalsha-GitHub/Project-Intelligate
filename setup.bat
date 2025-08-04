@echo off
REM Project Intelligate Setup Script for Windows

echo 🚀 Setting up Project Intelligate...

REM Check if .env files exist
if not exist .env (
    echo 📝 Creating .env file from template...
    copy .env.example .env
    echo ⚠️  Please edit .env file with your OpenAI API key and other settings
)

if not exist backend\.env (
    echo 📝 Creating backend .env file from template...
    copy backend\.env.example backend\.env
    echo ⚠️  Please edit backend\.env file with your settings
)

if not exist frontend\.env (
    echo 📝 Creating frontend .env file from template...
    copy frontend\.env.example frontend\.env
)

REM Backend setup
echo 🔧 Setting up backend...
cd backend

REM Create virtual environment if it doesn't exist
if not exist venv (
    echo 📦 Creating Python virtual environment...
    python -m venv venv
)

REM Activate virtual environment
echo 🔌 Activating virtual environment...
call venv\Scripts\activate

REM Install dependencies
echo 📦 Installing Python dependencies...
pip install -r requirements.txt

echo ✅ Backend setup complete!

REM Frontend setup
echo 🔧 Setting up frontend...
cd ..\frontend

REM Install dependencies
echo 📦 Installing Node.js dependencies...
npm install

echo ✅ Frontend setup complete!

cd ..

echo 🎉 Project Intelligate setup complete!
echo.
echo 📋 Next steps:
echo 1. Edit .env files with your API keys and settings
echo 2. Start the backend: cd backend ^&^& venv\Scripts\activate ^&^& uvicorn app.main:app --reload
echo 3. Start the frontend: cd frontend ^&^& npm run dev
echo.
echo 🐋 Or use Docker:
echo    docker-compose up --build
echo.
echo 📖 Access the application at http://localhost:3000
echo 📊 API documentation at http://localhost:8000/docs

pause
