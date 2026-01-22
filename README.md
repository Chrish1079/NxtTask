# NxtTask — Productivity Full-Stack Application

A full-stack web application for managing tasks and notes with user authentication, ownership-based access control, and AI-powered features. Built with React and Flask, NxtTask helps users organize their daily work with an intuitive interface and secure data management.

## Project Description

NxtTask is a productivity application that enables users to:
- Create and manage tasks with priorities, due dates, and completion tracking
- Write and organize notes with optional task linking
- Access AI-powered note summarization
- Securely manage personal data with JWT authentication
- Navigate large datasets with pagination

The application demonstrates full-stack development practices including RESTful API design, relational database modeling, JWT-based authentication, and modern React patterns.

## Technologies Used

### Frontend
- **React 19** - UI library for building interactive user interfaces
- **Vite** - Fast build tool and development server
- **React Router DOM 7** - Client-side routing and navigation
- **CSS3** - Custom styling with modern design patterns

### Backend
- **Flask 3.0** - Python web framework
- **Flask-SQLAlchemy 3.1** - ORM for database operations
- **Flask-JWT-Extended 4.6** - JWT token management for authentication
- **Flask-CORS 4.0** - Cross-origin resource sharing
- **bcrypt 4.1** - Password hashing and security
- **python-dotenv 1.0** - Environment variable management

### Database
- **SQLite** (default) - Lightweight database for development
- **PostgreSQL** (optional) - Production-ready relational database
- **SQLAlchemy** - Database abstraction layer

### Additional Tools
- **Hugging Face API** (optional) - AI-powered text summarization
- **Git** - Version control

## Setup and Run Instructions

### Prerequisites
- Python 3.8+ installed
- Node.js 18+ and npm installed
- PostgreSQL (optional, for production)

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create virtual environment:**
   ```bash
   python -m venv .venv
   ```

3. **Activate virtual environment:**
   - Windows: `.venv\Scripts\activate`
   - macOS/Linux: `source .venv/bin/activate`

4. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

5. **Configure environment variables:**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` and set:
   ```env
   DATABASE_URL=postgresql://user:password@localhost:5432/taskflow
   # Or leave empty to use SQLite (default)
   
   SECRET_KEY=your-secret-key-change-in-production
   JWT_SECRET_KEY=your-jwt-secret-change-in-production
   
   # Optional: for AI note summarization
   HUGGINGFACE_API_KEY=your-hf-token
   ```

6. **Run the backend server:**
   ```bash
   python run.py
   ```
   
   The backend will run at **http://localhost:5000**

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```
   
   The frontend will run at **http://localhost:5173**

### Running the Application

1. Ensure both backend and frontend servers are running
2. Open your browser and navigate to **http://localhost:5173**
3. Register a new account or log in with existing credentials
4. Start creating tasks and notes!

## Overview of Core Functionality

### Authentication & Authorization
- **User Registration**: Create new accounts with username, email, and password
- **User Login**: Authenticate with username and password to receive JWT token
- **User Logout**: Securely clear session and redirect to login
- **Protected Routes**: All task and note pages require valid authentication
- **Ownership-Based Access**: Users can only access, modify, or delete their own data

### Task Management
- **Create Tasks**: Add new tasks with title, description, due date, and priority level
- **List Tasks**: View all tasks with pagination (10 per page by default)
- **View Task Details**: See full task information including completion status
- **Update Tasks**: Modify task properties including marking as complete/incomplete
- **Delete Tasks**: Remove tasks from your list
- **Task Features**:
  - Priority levels: Low, Medium, High
  - Due date tracking
  - Completion status toggle
  - Description field for additional details

### Note Management
- **Create Notes**: Write notes with title and content, optionally link to tasks
- **List Notes**: Browse all notes with pagination and preview
- **View Note Details**: Read full note content with metadata
- **Update Notes**: Edit note title and content
- **Delete Notes**: Remove notes from your collection
- **Note Features**:
  - Rich text content
  - Optional task linking (relational data)
  - AI-powered summarization
  - Last updated timestamp

### Pagination
- **Backend**: GET requests support `?page=1&per_page=10` query parameters
- **Frontend**: Pagination controls with Previous/Next buttons and page information
- **Features**:
  - Configurable items per page (1-100)
  - Total count and page information
  - Smooth scrolling to top on page change

### AI Features (Optional)
- **Note Summarization**: Generate concise summaries of note content
- **Implementation**: Uses Hugging Face BART model when API key is provided
- **Fallback**: Extractive summarization (first N sentences) when no API key

### API Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/me` | Get current user | Yes |
| GET | `/api/tasks` | List tasks (paginated) | Yes |
| POST | `/api/tasks` | Create task | Yes |
| GET | `/api/tasks/:id` | Get task details | Yes |
| PATCH | `/api/tasks/:id` | Update task | Yes |
| DELETE | `/api/tasks/:id` | Delete task | Yes |
| GET | `/api/notes` | List notes (paginated) | Yes |
| POST | `/api/notes` | Create note | Yes |
| GET | `/api/notes/:id` | Get note details | Yes |
| PATCH | `/api/notes/:id` | Update note | Yes |
| DELETE | `/api/notes/:id` | Delete note | Yes |
| POST | `/api/notes/:id/summarize` | Summarize note | Yes |

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── __init__.py          # Flask app factory, database, JWT setup
│   │   ├── models.py            # User, Task, Note database models
│   │   └── routes/
│   │       ├── auth.py          # Authentication endpoints
│   │       ├── tasks.py         # Task CRUD endpoints
│   │       └── notes.py         # Note CRUD endpoints
│   ├── config.py                # Application configuration
│   ├── run.py                   # Application entry point
│   ├── requirements.txt         # Python dependencies
│   ├── env.example              # Environment variables template
│   └── .gitignore              # Git ignore rules
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js        # API client with JWT handling
│   │   ├── components/
│   │   │   ├── Layout.jsx       # Main layout with navigation
│   │   │   ├── ProtectedRoute.jsx  # Route protection
│   │   │   └── Pagination.jsx   # Pagination controls
│   │   ├── context/
│   │   │   └── AuthContext.jsx # Authentication state management
│   │   ├── pages/
│   │   │   ├── Login.jsx        # Login page
│   │   │   ├── Register.jsx     # Registration page
│   │   │   ├── Dashboard.jsx    # Home dashboard
│   │   │   ├── TaskList.jsx     # Task list with pagination
│   │   │   ├── TaskForm.jsx     # Create/edit task form
│   │   │   ├── TaskDetail.jsx   # Task detail view
│   │   │   ├── NoteList.jsx     # Note list with pagination
│   │   │   ├── NoteForm.jsx     # Create/edit note form
│   │   │   └── NoteDetail.jsx   # Note detail with summarization
│   │   ├── App.jsx              # Main app component with routing
│   │   ├── main.jsx             # React entry point
│   │   ├── App.css              # Application styles
│   │   └── index.css            # Global styles
│   ├── package.json             # Node.js dependencies
│   ├── vite.config.js           # Vite configuration
│   └── index.html               # HTML template
└── README.md                     # This file
```

## Deployment

### Deployment Link
_Deploy your application and add the link here when ready._

### Deployment Notes
- Backend can be deployed to platforms like Heroku, Railway, or Render
- Frontend can be deployed to Vercel, Netlify, or GitHub Pages
- Ensure environment variables are configured in your deployment platform
- Update CORS settings in `backend/app/__init__.py` for production domain
- Use PostgreSQL for production database instead of SQLite

## License

MIT License - feel free to use this project for learning and development.

## Author

Built as a capstone project demonstrating full-stack development skills.
