# Mini Social Post App
React (Vite) + Express + MongoDB, with a feed inspired by TaskPlanet's Social page.

## Run locally
1. `cd backend && npm install`, copy `.env.example` to `.env`, fill it in, then `npm start`
2. `cd frontend && npm install`, copy `.env.example` to `.env`, then `npm run dev`

## Deploy
1. MongoDB Atlas: create a free cluster and database user, allow network access from 0.0.0.0/0, copy the connection string.
2. Render (Web Service): root `backend`, build `npm install`, start `npm start`, env `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`.
3. Vercel: root `frontend`, env `VITE_API_URL` = Render URL (no trailing slash).
4. Set `CLIENT_URL` on Render to the Vercel URL (no trailing slash) and redeploy.

## Notes
Two collections (`users`, `posts`). Images are resized in the browser and stored in the post document.
