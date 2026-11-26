<<<<<<< HEAD
# Opportune — early-career jobs & resumes

Opportune is a React job board for fresh graduates with employer job posting, candidate applications, a live resume builder, and application tracking. The Express API uses MongoDB via Mongoose and sends employer notifications through Nodemailer when SMTP is configured.

## Project structure

- `client/src/main.jsx` — app shell, shared state, navigation, and job board screens
- `client/src/components/ResumePage.jsx` — resume editor, live preview, and template controls
- `client/src/data/jobs.js` — sample opportunities and job data helpers
- `client/src/utils/createResumePdf.js` — resume PDF export
- `client/src/styles/` — shared, feature, and responsive stylesheets
- `server/models/` — MongoDB user, job, and application models
- `server/routes/` — API routes for jobs, users, and applications
- `server/services/mailer.js` — employer email notifications

## Start the app

1. Install Node.js 20+ and MongoDB Community Server, or use a MongoDB Atlas connection string.
2. Open a terminal in this folder and run `npm install`.
3. Run `npm install` in `client` and `server`.
4. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`. To enable Google sign-in, create a Google OAuth web client ID and set it as `GOOGLE_CLIENT_ID` in `server/.env` and `VITE_GOOGLE_CLIENT_ID` in `client/.env` (copy `client/.env.example`). Add `http://localhost:5173` as an authorized JavaScript origin in Google Cloud.
5. To enable password reset emails, configure the SMTP values and `MAIL_FROM` in `server/.env`, and set `APP_URL` to the public site URL. Employer application alerts also use SMTP and `EMPLOYER_NOTIFICATION_EMAIL`.
   Set `AUTH_SECRET` to a long random value before deploying. Account sign-up requires a unique email and a password of at least 8 characters; passwords are stored as salted hashes. Password reset links expire after one hour and can only be used once.
6. In separate terminals, run `npm run dev` in `client` and `npm run dev` in `server`.
7. Visit http://localhost:5173. The UI includes sample jobs so it can be explored immediately; API health is at http://localhost:4000/api/health.

## API

- `GET /api/jobs?search=&location=&type=` — search open roles
- `POST /api/jobs` — publish a job
- `PATCH /api/jobs/:id` — update or close a job
- `POST /api/users/register`, `POST /api/users/login` — email/password account sign-up and sign-in
- `POST /api/users/google` — verify a Google ID token and sign in or create an account
- `POST /api/users/forgot-password`, `POST /api/users/reset-password` — request and complete a one-time email reset
- `GET /api/users/:id`, `PATCH /api/users/:id` — retrieve/update profile
- `POST /api/applications` — apply; saves a resume snapshot and sends an email alert when SMTP is configured
- `GET /api/applications?candidate=&job=` — candidate or employer tracking
- `PATCH /api/applications/:id` — update application status

When MongoDB is configured, accounts, jobs, and applications are stored through the API. Sign-up and sign-in issue signed session tokens. Applying requires a candidate account; posting jobs and reviewing applications requires an employer account. The interface also keeps sample opportunities available if the API is offline; those sample-only actions are held in memory.
=======
>>>>>>> 33e02666ef20001c6a8f0c0916f5ab5b54da04c1

