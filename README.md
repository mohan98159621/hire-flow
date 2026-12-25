# HireFlow

HireFlow is a hiring workflow project.

## Project structure

- `backend/` - backend application
- `frontend/` - frontend application

## Run the backend

```powershell
cd .\backend
npm install
npm run dev
```

The backend runs on port `5000` by default (or the `PORT` value in `backend/.env`).
Check that it is running at <http://localhost:5000/health>.

## Authentication API

The backend exposes these endpoints:

- `POST /api/auth/signup` - create an account and sign in
- `POST /api/auth/login` - sign in
- `POST /api/auth/refresh` - rotate the refresh token
- `POST /api/auth/logout` - revoke the current session
- `GET /api/auth/me` - return the signed-in user

Access and refresh tokens are sent only as `HttpOnly` cookies. Signup accepts
Signup accepts `name`, `email`, `role`, `password`, and `confirmPassword`.
Public signup allows `candidate` or `recruiter`; `admin` must be assigned
privately. Login and `/me` responses include the user's role. Passwords must be
at least 8 characters and no more than 72 UTF-8 bytes. Refresh tokens rotate on
use and are stored hashed per session.
Browser clients must send requests with credentials enabled; tokens are not
returned in JSON.

Copy `backend/.env.example` to `backend/.env`, then set `MONGO_URI`,
`JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET` to private values. The JWT secrets
must each be at least 32 bytes and must be different. `FRONTEND_ORIGIN` defaults
to `http://localhost:5173`. For a cross-site production frontend, set
`COOKIE_SAME_SITE=none`, use HTTPS, set `NODE_ENV=production`, and configure the
exact frontend origin.

## Run the frontend

In another terminal:

```powershell
cd .\frontend
npm install
npm run dev
```

Open the Vite URL (normally <http://localhost:5173>). The frontend sends
credentialed requests to the backend at `http://localhost:5000` by default.
Override it with `VITE_API_BASE_URL` in `frontend/.env.local` if needed.
After sign-in or signup, the browser navigates to `/dashboard`; refreshing the
page restores the session from the HttpOnly cookie.

Run backend tests with `npm test` from `backend/`, and build the frontend with
`npm run build` from `frontend/`.
