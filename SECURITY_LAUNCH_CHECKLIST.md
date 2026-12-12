# FUTUREMIND AI — Stage 6 Security, Privacy & Launch Checklist

## Included in this development package
- Helmet security headers and a restrictive Content Security Policy baseline.
- Request-size limit and JSON validation.
- Per-IP rate limit on the AI analysis endpoint (10 requests per minute by default).
- 30-second upstream AI request timeout.
- Safer public error messages; provider response details are not returned to users.
- No-store response headers for health and analysis endpoints.
- Draft privacy notice and terms of use.
- `.env.example` and `.gitignore` retained from the earlier project.

## Before any public launch — required
- [ ] Install dependencies and run locally with a supported Node.js version (18+).
- [ ] Test on Android, iPhone and desktop browsers.
- [ ] Test sign-up, sign-in, sign-out, password reset and email confirmation if Supabase is enabled.
- [ ] Verify Supabase Row Level Security using two separate test accounts; confirm one user cannot read, update or delete another user's data.
- [ ] Complete authenticated cloud sync for feedback before claiming feedback is backed up to an account.
- [ ] Keep all API keys server-side. Rotate any key that has ever been exposed.
- [ ] Configure HTTPS at the hosting provider and set `NODE_ENV=production`.
- [ ] If hosted behind a trusted reverse proxy, set `TRUST_PROXY=true`; otherwise leave it unset.
- [ ] Set provider usage limits and billing alerts; the rate limit is only a basic control and can be bypassed by distributed traffic.
- [ ] Add abuse reporting, support contact, data export and account deletion processes.
- [ ] Decide data retention periods and a process for handling deletion requests.
- [ ] Review the privacy notice and terms with a qualified professional for the countries where the app will be offered.
- [ ] Decide minimum age and build appropriate age safeguards before accepting public users.
- [ ] Conduct an independent security review and accessibility review.
- [ ] Test backups and recovery if cloud storage is introduced.
- [ ] Add monitoring that avoids recording users' private decision text.
- [ ] Verify the final production build, domain, store listings and app signing under accounts controlled by the owner.

## Local run
1. Install Node.js 18 or newer on a computer/cloud development environment.
2. Extract this ZIP and open the project folder.
3. Run `npm install`.
4. Copy `.env.example` to `.env` and add the Gemini API key only to the server environment.
5. Run `npm start` and open `http://localhost:3000`.

The Android phone alone may not be enough to complete all hosting, security and app-store release steps conveniently. A cloud development environment or computer may be needed.

## Honest release status
This package is a security-hardening and launch-preparation source build. It has not been penetration-tested, legally reviewed, deployed, independently audited or submitted to app stores. Passing the checklist is required before describing the product as production-ready.
