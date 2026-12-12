# FUTUREMIND AI — Website Deployment Package
Owned by **FAITH~BASE STUDIOS**  
Tagline: **Explore Possibilities. Understand Consequences.**

## What this website includes
- Responsive web dashboard and Future Simulator.
- AI scenario analysis endpoint (Gemini; requires a private server API key).
- Optimistic, realistic and challenging possibilities, plus risks, opportunities, assumptions, unknowns and next steps.
- Browser-local decision history.
- Reality Feedback Loop and transparent rule-based personal insights.
- Supabase sign-up/sign-in interface and SQL schema (requires project URL/public anon key; feedback cloud sync is not implemented yet).
- Baseline server security headers, rate limiting and request validation.

## Deploy as a public website (Render)
1. Create a GitHub account if you do not already have one.
2. Upload the contents of this project folder to a new GitHub repository named `futuremind-ai`. Do not upload a real `.env` file or private API key.
3. Sign in to Render and choose **New → Blueprint**. Connect the GitHub repository.
4. Render reads `render.yaml` and creates the Node web service.
5. In the Render service's Environment settings, add `GEMINI_API_KEY` with your private Gemini API key. Keep it secret; never paste it into chat or browser code.
6. Deploy. Wait for the service to finish building.
7. Open the `onrender.com` URL Render assigns. Check `/api/health` to see whether the AI key is configured.

## Important account setup
The account interface uses Supabase. To enable it, create a Supabase project, add the Project URL and anon/public key to `public/supabase-config.js`, and run `supabase_schema.sql` in the Supabase SQL Editor. Never use the Supabase `service_role` key in browser code. The outcome journal currently saves locally in the browser; authenticated cloud sync for reflections still needs implementation.

## Current honest status
This is a deployable Node website source package, not a live website yet. It has not been deployed or independently tested. Live AI requires the owner's Gemini API key. Public launch also requires testing, account/database configuration, legal review, and a security review. The free hosting plan may sleep or have usage limits; check current provider terms before relying on it.

## Local test
Use Node.js 18 or newer:
- `npm install`
- Set `GEMINI_API_KEY` in your environment (optional for dashboard; required for live AI).
- `npm start`
- Open `http://localhost:3000`
