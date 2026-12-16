# NeoLearn

NeoLearn is a responsive education platform starter for students, teachers and lifelong learners. It includes a web/PWA frontend, an Express backend and a MySQL schema.

## Included
- Responsive landing page for desktop, tablet and phone
- Installable Progressive Web App foundation
- Student/teacher account registration and login
- Password hashing and JWT authentication
- MySQL connection and starter schema
- Public course listing and teacher course creation endpoint
- Basic protected profile endpoint

## Requirements
- Node.js 18 or newer
- MySQL 8 or compatible MySQL server
- npm

## Run locally or in GitHub Codespaces
1. Open this project folder in your Codespace.
2. Open the terminal and run `npm install`.
3. Create a MySQL database named `neolearn`, then import `database/schema.sql`.
4. Copy `.env.example` to `.env` and enter your MySQL details and a long random `JWT_SECRET`.
5. Run `npm run dev` (or `npm start`).
6. Open port 3000 when Codespaces asks, or use the forwarded port shown in the Ports tab.

## Important database note
A Codespace does not automatically include a MySQL server. Use a MySQL service/container or a hosted MySQL database, then put its connection details in `.env`. Never commit `.env` or share database passwords.

## First test
- Visit `/` to see the NeoLearn homepage.
- Visit `/api/health` to check the server.
- Register a test account using the Sign up form.
- Sign in and open the dashboard.

## Project folders
- `frontend/`: browser and mobile PWA interface
- `backend/`: Express server, API routes and database access
- `database/`: MySQL schema

## Current scope
This is a working foundation, not a finished production education service. Course authoring screens, payments, certificates, advanced exams, AI tutor integration, email verification, password reset and production deployment/security review are later milestones. Do not use real student data until those safeguards are implemented.
