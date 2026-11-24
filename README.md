# Launchpad — early-career jobs & resumes

Launchpad is a React job board for fresh graduates with employer job posting, candidate applications, a live resume builder, and application tracking. The Express API uses MongoDB via Mongoose and sends employer notifications through Nodemailer when SMTP is configured.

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
4. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`. To enable application email alerts, fill in the SMTP values and `EMPLOYER_NOTIFICATION_EMAIL`.
   Set `AUTH_SECRET` to a long random value before deploying. Account sign-up requires a unique email and a password of at least 8 characters; passwords are stored as salted hashes.
5. In separate terminals, run `npm run dev` in `client` and `npm run dev` in `server`.
6. Visit http://localhost:5173. The UI includes sample jobs so it can be explored immediately; API health is at http://localhost:4000/api/health.

## API

- `GET /api/jobs?search=&location=&type=` — search open roles
- `POST /api/jobs` — publish a job
- `PATCH /api/jobs/:id` — update or close a job
- `POST /api/users` — create a candidate or employer profile
- `GET /api/users/:id`, `PATCH /api/users/:id` — retrieve/update profile
- `POST /api/applications` — apply; saves a resume snapshot and sends an email alert when SMTP is configured
- `GET /api/applications?candidate=&job=` — candidate or employer tracking
- `PATCH /api/applications/:id` — update application status

When MongoDB is configured, accounts, jobs, and applications are stored through the API. Sign-up and sign-in issue signed session tokens. Applying requires a candidate account; posting jobs and reviewing applications requires an employer account. The interface also keeps sample opportunities available if the API is offline; those sample-only actions are held in memory.

