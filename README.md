# WorkNest – Smart Remote Team Workspace

A full-stack MERN application for managing remote teams, projects, tasks, team members, and announcements from one centralized workspace.

## Features

- **User Authentication** - Secure JWT-based authentication with bcryptjs password hashing
- **Workspace Management** - Create and manage workspaces for your team
- **Project Management** - Create and track projects with status and deadlines
- **Task Management** - Full task management with priorities, status tracking, and Kanban board
- **Team Management** - Add and manage team members
- **Announcements** - Publish and view announcements for team communication
- **Dashboard** - Real-time statistics and overview of workspace

## Technology Stack

### Frontend
- React 18
- Vite
- React Router
- Axios
- Lucide React Icons
- CSS3

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

## Project Structure

```
WorkNest/
├── client/          # React frontend
├── server/          # Express backend
├── .gitignore
├── README.md
└── start-windows.bat
```

## Quick Start

### Prerequisites
- Node.js (v14+)
- MongoDB running locally

### Installation

1. **Backend Setup**
```bash
cd server
npm install
copy .env.example .env
npm run dev
```

2. **Frontend Setup** (in new terminal)
```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

### Using the Batch File (Windows)
Simply double-click `start-windows.bat` to automatically:
1. Install dependencies
2. Create `.env` file
3. Start both backend and frontend

## Environment Variables

Create `server/.env`:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/worknest
JWT_SECRET=your_secret_key_here
CLIENT_URL=http://localhost:5173
```

## Default Credentials

After registration, you can create a workspace and start managing tasks.

## API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Workspaces
- `GET /api/workspaces` - Get all workspaces
- `POST /api/workspaces` - Create workspace
- `POST /api/workspaces/:id/members` - Add member

### Projects
- `GET /api/projects` - Get projects
- `POST /api/projects` - Create project
- `PATCH /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Tasks
- `GET /api/tasks` - Get tasks
- `POST /api/tasks` - Create task
- `PATCH /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

### Announcements
- `GET /api/announcements` - Get announcements
- `POST /api/announcements` - Create announcement

## License

MIT
