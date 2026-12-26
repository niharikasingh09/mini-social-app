# Mini Social Post App

A full-stack social feed inspired by the Social page of the TaskPlanet app.

## Features
- Sign up and log in with email and password
- Create posts with text, an image, or both
- Public feed with All Post, Most Liked and Most Commented tabs
- Like and comment, with usernames saved
- Paginated feed ("Load more")

## Tech Stack
- **Frontend:** React (Vite), plain CSS
- **Backend:** Node.js, Express
- **Database:** MongoDB (two collections: `users` and `posts`)
- **Auth:** JWT, with passwords hashed using bcrypt

## Project Structure
```
backend/    Express API
frontend/   React app
```

## Run Locally
You need Node.js and a MongoDB connection string.

**Backend**
```
cd backend
npm install
copy .env.example .env    # then fill in the values
npm start
```

**Frontend** (in a second terminal)
```
cd frontend
npm install
copy .env.example .env
npm run dev
```
Open http://localhost:5173

## API
| Method | Route | Purpose |
|---|---|---|
| POST | /api/auth/signup | Create an account |
| POST | /api/auth/login | Log in |
| GET | /api/posts | Get the feed |
| POST | /api/posts | Create a post (login required) |
| POST | /api/posts/:id/like | Like or unlike (login required) |
| POST | /api/posts/:id/comments | Add a comment (login required) |

## Live Demo
- Frontend: https://mini-social-app-frontend-six.vercel.app
- Backend: https://mini-social-app-2.onrender.com/api/posts
