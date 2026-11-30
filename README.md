# Opportune

Opportune connects early-career candidates with jobs in Egypt. Candidates can search and apply for jobs, build and download a resume, and track applications. Employers can post jobs and review applicants.

## Tech

React, Node.js, Express, MongoDB, Nodemailer, and Vercel.

## Run locally

Requires Node.js 20.19+ or 22.12+, npm, and MongoDB.

1. Install dependencies: `npm run install:all`
2. Copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env`.
3. Set `MONGODB_URI`, `AUTH_SECRET`, and matching Google client IDs (`GOOGLE_CLIENT_ID` and `VITE_GOOGLE_CLIENT_ID`).
4. In separate terminals, run `npm run api` and `npm run dev`.

Run the automated tests with `npm test`.

## Email

Email is optional. Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, and `MAIL_FROM` to enable password-reset and new-application emails.

## Deploy

The Vercel production site is [opportune-bice.vercel.app](https://opportune-bice.vercel.app). Configure `MONGODB_URI`, `AUTH_SECRET`, both Google client IDs, `APP_URL`, and `CLIENT_URL` in Vercel, then run `npx vercel deploy --prod`.

MongoDB Atlas must allow connections from Vercel. In Atlas, open **Security → Network Access → Add IP Address** and add `0.0.0.0/0`. This allows any IP to connect; use a strong database password and a read/write-only database user.

Email notifications are inactive until SMTP is configured. Keep `.env` files and secrets out of Git.
