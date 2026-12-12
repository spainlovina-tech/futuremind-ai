FUTUREMIND AI - FRONTEND FILES
Owned by FAITH~BASE STUDIOS.

This folder is the missing public website frontend for the existing Node/Express project.
It is designed to work with the existing server.js routes:
- GET /api/health
- POST /api/analyze

INSTALL:
1. In your existing GitHub repository, create a folder named public.
2. Put index.html, styles.css and app.js inside public.
3. Commit the changes.
4. Redeploy the existing Render service.

Do not put your Gemini API key in these files. Add it only as the GEMINI_API_KEY environment variable in Render.
The browser history is stored locally on the device. Supabase account features are not included in this frontend.
