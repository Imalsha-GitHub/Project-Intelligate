# Project Intelligate - Technical Documentation

## Architecture Overview

Project Intelligate is built with a modern full-stack architecture:

- **Frontend**: React 18 + TypeScript + Tailwind CSS
- **Backend**: Python FastAPI + SQLAlchemy
- **Database**: SQLite (MVP) / PostgreSQL (Production)
- **AI Service**: OpenAI GPT-4o API
- **Authentication**: JWT-based with role management
- **Deployment**: Docker containers on Verpes platform

## API Documentation

### Authentication Endpoints

#### POST `/auth/register`

Register a new user account.

```json
{
  "email": "user@intelligate.com",
  "username": "username",
  "password": "secure_password",
  "role": "user",
  "department": "Marketing"
}
```

#### POST `/auth/login`

Authenticate user and receive access token.

```json
{
  "email": "user@intelligate.com",
  "password": "secure_password"
}
```

### Chat Endpoints

#### POST `/chat/message`

Send a message and receive AI response.

```json
{
  "content": "Your message here",
  "session_id": 123
}
```

#### GET `/chat/sessions`

Get user's chat sessions.

#### GET `/chat/sessions/{session_id}`

Get specific chat session with messages.

#### DELETE `/chat/sessions/{session_id}`

Delete a chat session.

### Knowledge Base Endpoints

#### POST `/knowledge/upload`

Upload a knowledge base file (PDF/Markdown).

#### GET `/knowledge/files`

Get all knowledge base files.

#### GET `/knowledge/prompts`

Get prompt templates.

#### POST `/knowledge/prompts`

Create a new prompt template.

### Admin Endpoints

#### GET `/admin/users`

Get all users (admin only).

#### PUT `/admin/users/{user_id}`

Update user details (admin only).

#### GET `/admin/usage-stats`

Get platform usage statistics.

## Database Schema

### Users Table

- `id`: Primary key
- `email`: Unique email address
- `username`: Unique username
- `hashed_password`: Bcrypt hashed password
- `role`: User role (user, admin, manager)
- `department`: User department
- `is_active`: Account status
- `created_at`: Creation timestamp

### Chat Sessions Table

- `id`: Primary key
- `user_id`: Foreign key to users
- `title`: Session title
- `created_at`: Creation timestamp
- `updated_at`: Last update timestamp

### Chat Messages Table

- `id`: Primary key
- `session_id`: Foreign key to chat_sessions
- `role`: Message role (user, assistant, system)
- `content`: Message content
- `timestamp`: Message timestamp
- `tokens_used`: AI tokens consumed

### Usage Logs Table

- `id`: Primary key
- `user_id`: Foreign key to users
- `endpoint`: API endpoint called
- `tokens_used`: Tokens consumed
- `cost`: Estimated cost
- `timestamp`: Log timestamp

### Knowledge Base Table

- `id`: Primary key
- `filename`: Stored filename
- `original_filename`: Original filename
- `file_type`: File type (pdf, md, txt)
- `content`: Extracted text content
- `uploaded_by`: Foreign key to users
- `uploaded_at`: Upload timestamp
- `is_active`: File status

### Prompt Templates Table

- `id`: Primary key
- `title`: Template title
- `description`: Template description
- `prompt_text`: Template content
- `category`: Template category
- `roles`: Allowed user roles (JSON string)
- `created_by`: Foreign key to users
- `created_at`: Creation timestamp
- `is_active`: Template status

## Security Features

### Authentication

- JWT tokens with configurable expiration
- Bcrypt password hashing
- Role-based access control
- Secure HTTP-only cookie support (optional)

### API Security

- CORS configuration
- Request rate limiting (planned)
- Input validation and sanitization
- SQL injection prevention via SQLAlchemy ORM

### Data Protection

- Sensitive environment variables
- File upload restrictions
- User data isolation
- Audit logging

## Deployment Guide

### Development Setup

1. Clone the repository
2. Run setup script: `./setup.sh` (Unix) or `setup.bat` (Windows)
3. Configure environment variables
4. Start backend: `uvicorn app.main:app --reload`
5. Start frontend: `npm run dev`

### Docker Deployment

1. Configure environment variables in `.env`
2. Build and run: `docker-compose up --build`
3. Access application at http://localhost

### Production Deployment

1. Set up production environment variables
2. Configure SSL certificates
3. Set up reverse proxy (Nginx)
4. Configure monitoring and logging
5. Set up automated backups

## Environment Variables

### Backend

- `OPENAI_API_KEY`: OpenAI API key
- `SECRET_KEY`: JWT signing secret
- `DATABASE_URL`: Database connection string
- `CORS_ORIGINS`: Allowed frontend origins
- `MAX_UPLOAD_SIZE`: Maximum file upload size
- `ALLOWED_FILE_TYPES`: Allowed file extensions

### Frontend

- `VITE_API_URL`: Backend API URL
- `VITE_APP_NAME`: Application name
- `VITE_APP_VERSION`: Application version

## Monitoring & Analytics

### Usage Tracking

- Token consumption per user
- API endpoint usage
- Chat session metrics
- Error rate monitoring

### Performance Metrics

- Response time tracking
- Database query performance
- Memory and CPU usage
- File upload metrics

## Future Enhancements

### Phase 2 Features

- Vector database integration (Pinecone/Weaviate)
- Semantic search capabilities
- Azure AD/SSO integration
- Advanced role permissions
- Team-based workspaces
- Plugin architecture

### Phase 3 Features

- Multi-language support
- Voice input/output
- Integration with external tools (Jira, Slack)
- Advanced analytics dashboard
- Custom model fine-tuning
- Mobile application

## Troubleshooting

### Common Issues

1. **OpenAI API Errors**: Check API key and rate limits
2. **Database Connection**: Verify DATABASE_URL format
3. **CORS Issues**: Update CORS_ORIGINS configuration
4. **File Upload Failures**: Check file size and type restrictions
5. **Authentication Problems**: Verify JWT secret and token expiration

### Performance Optimization

1. Database indexing for frequently queried fields
2. Redis caching for chat sessions (planned)
3. CDN for static assets
4. Database connection pooling
5. Async processing for heavy operations

## Support & Maintenance

### Regular Tasks

- Monitor API usage and costs
- Update dependencies and security patches
- Backup database regularly
- Review and rotate secrets
- Monitor system resources

### User Support

- User training documentation
- FAQ and troubleshooting guide
- Feedback collection system
- Feature request tracking
