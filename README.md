# Thursday Night Invitational — Vercel Deployment Guide

## 1. Create Free Keys
1. **Google AI Studio (Gemini API Key):** Go to https://aistudio.google.com/ and create an API key (`GEMINI_API_KEY`).
2. **Firebase Project (Firestore + Anonymous Auth):**
   - Go to https://console.firebase.google.com/ -> Add Project.
   - Enable **Authentication -> Sign-in method -> Anonymous**.
   - Create a **Firestore Database** (start in production or test mode, then set rules for `artifacts/{appId}/public/data/**`).
   - Go to **Project Settings -> Your Apps -> Web App** and copy the `firebaseConfig` JSON object as a single-line string.

## 2. Deploy to Vercel
1. Push this folder to a GitHub repository (or import directly via Vercel CLI `npx vercel`).
2. In your Vercel project's **Settings -> Environment Variables**, add:
   - `GEMINI_API_KEY` = your Google AI Studio key
   - `VITE_FIREBASE_CONFIG` = single-line JSON string of your Firebase web config
   - (Optional) `GEMINI_MODEL` = `gemini-2.5-flash`
3. Deploy! Vercel will build the Vite React app and expose `/api/parse-scorecard` automatically.

## 3. Share the Link
Text the resulting `https://<your-project>.vercel.app` link to your league!
Default Commissioner PIN: `2026` (changeable in Commissioner -> Engine & Code).
