# Campus Marketplace

A full-stack MERN campus-only marketplace for verified college students to buy, sell, request, save, report, and chat about used items. The first version intentionally does not include payment gateway integration; students coordinate payment and pickup independently.

## Tech Stack

- Frontend: React, Vite, React Router, Tailwind CSS, Axios, Zustand, React Hook Form, React Hot Toast
- Backend: Node.js, Express.js, MongoDB Atlas, Mongoose, JWT, bcryptjs, Socket.io
- Image Uploads: Cloudinary
- Deployment: Vercel frontend, Render backend, MongoDB Atlas database

## Project Structure

```text
backend/
  src/
    config/         database, env, Cloudinary
    controllers/    route business logic
    middleware/     auth, roles, uploads, errors
    models/         User, Listing, WantedPost, Message, Conversation, Notification, Report
    routes/         REST API routes
    sockets/        Socket.io authentication and events
    utils/          shared helpers
    validators/     request validation
frontend/
  src/
    components/     layout, reusable UI, cards
    lib/            API client, constants, utilities
    pages/          application views
    routes/         protected routes and router
    stores/         Zustand stores
```

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Configure backend:

```bash
cp backend/.env.example backend/.env
```

Set `MONGO_URI`, `JWT_SECRET`, `APPROVED_EMAIL_DOMAINS`, and Cloudinary credentials.

3. Configure frontend:

```bash
cp frontend/.env.example frontend/.env
```

4. Start both apps:

```bash
npm run dev
```

Frontend runs on `http://localhost:5173`; backend runs on `http://localhost:5000`.

## Core API

- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/profile`
- Listings: `GET /api/listings`, `POST /api/listings`, `PUT /api/listings/:id`, `DELETE /api/listings/:id`, `PATCH /api/listings/:id/sold`, `PATCH /api/listings/:id/save`
- Wanted Posts: `GET /api/wanted`, `POST /api/wanted`, `PUT /api/wanted/:id`, `DELETE /api/wanted/:id`
- Messages: `GET /api/messages/conversations`, `POST /api/messages/conversations`, `GET /api/messages/:conversationId`, `POST /api/messages`
- Notifications: `GET /api/notifications`, `PATCH /api/notifications/:id/read`
- Reports: `POST /api/reports/:targetType/:targetId`
- Admin: `GET /api/admin/overview`, users, listings, wanted posts, reports

## Deployment Notes

- Backend on Render:
  - Build command: `npm install`
  - Start command: `npm run start --workspace backend`
  - Add backend environment variables from `backend/.env.example`
- Frontend on Vercel:
  - Root directory: `frontend`
  - Build command: `npm run build`
  - Output directory: `dist`
  - Set `VITE_API_URL` and `VITE_SOCKET_URL` to the Render backend URL
- MongoDB Atlas:
  - Add Render outbound access or allow trusted network access
  - Use a dedicated database user with a strong password

## Security Defaults

- JWT protected routes and admin role authorization
- bcrypt password hashing
- Approved email domain validation
- Helmet, CORS, rate limiting, centralized error handling
- Mongoose indexes for search, filters, dashboard queries, and notifications
