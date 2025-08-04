# Project Intelligate - Quick Start Guide

## 🚀 Quick Setup (Recommended)

### Option 1: Using Setup Scripts

```bash
# For Unix/Linux/Mac
./setup.sh

# For Windows
setup.bat
```

### Option 2: Manual Setup

#### Prerequisites

- Python 3.9+
- Node.js 18+
- Git

#### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your OpenAI API key
```

#### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
# Edit .env if needed
```

## 🔑 Configuration

### Required Environment Variables

1. **Backend** (`backend/.env`):

   ```
   OPENAI_API_KEY=your_openai_api_key_here
   SECRET_KEY=your_super_secret_jwt_key_here
   ```

2. **Frontend** (`frontend/.env`):
   ```
   VITE_API_URL=http://localhost:8000
   ```

## 🏃‍♂️ Running the Application

### Development Mode

```bash
# Terminal 1 - Backend
cd backend
source venv/bin/activate  # Windows: venv\Scripts\activate
uvicorn app.main:app --reload

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### Docker (Production-like)

```bash
# Copy environment variables
cp .env.example .env
# Edit .env with your settings

# Start with Docker Compose
docker-compose up --build
```

## 🌐 Access Points

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

## 👤 Default Credentials

**Admin Account** (automatically created):

- Email: `admin@intelligate.com`
- Password: `aurora_admin_2024`

## 🧪 Testing the Setup

1. Open http://localhost:3000
2. Login with admin credentials
3. Try sending a test message
4. Check that prompts are loaded
5. Test file upload (admin only)

## 🛠️ Troubleshooting

### Common Issues

1. **Backend won't start**

   - Check if Python virtual environment is activated
   - Verify OpenAI API key is set in `.env`
   - Check if port 8000 is available

2. **Frontend won't start**

   - Run `npm install` to ensure dependencies are installed
   - Check if port 3000 is available
   - Verify Node.js version (18+)

3. **Can't login**

   - Check if backend is running on port 8000
   - Verify database was created (`intelligate.db` in backend folder)
   - Check browser console for errors

4. **AI responses not working**
   - Verify OpenAI API key is correct and has credit
   - Check backend logs for API errors
   - Ensure internet connection is stable

### Getting Help

- Check the `docs/TECHNICAL_DOCS.md` for detailed information
- Review the development timeline in `DEVELOPMENT_TIMELINE.md`
- Look at the backend logs for detailed error messages

## 🔄 Development Workflow

1. Make changes to code
2. Backend automatically reloads (if using `--reload`)
3. Frontend automatically reloads (Vite HMR)
4. Test changes in browser
5. Check console/terminal for errors

## 📦 Production Deployment

For production deployment on Verpes platform:

1. Set production environment variables
2. Build frontend: `cd frontend && npm run build`
3. Use Docker Compose: `docker-compose up -d`
4. Configure reverse proxy/load balancer
5. Set up SSL certificates
6. Configure monitoring and backups

## 🎯 Next Steps

1. **Week 1**: Complete MVP features
2. **Week 2**: Polish, test, and deploy
3. **Post-launch**: Monitor usage and gather feedback
4. **Future**: Implement advanced features (vector search, SSO, etc.)

## 📋 Feature Checklist

- [x] User authentication & registration
- [x] Real-time chat interface
- [x] OpenAI GPT-4o integration
- [x] Role-based prompt templates
- [x] Knowledge base file upload
- [x] Usage tracking and analytics
- [x] Admin panel for user management
- [x] Responsive design
- [x] Docker containerization
- [ ] Production deployment
- [ ] User training & documentation
- [ ] Monitoring & alerting

## 🤝 Contributing

1. Follow the existing code structure
2. Add proper error handling
3. Write clear commit messages
4. Test changes thoroughly
5. Update documentation as needed

Happy coding! 🚀
