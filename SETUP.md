# AdmitAI — Quick Start Guide

## Prerequisites
- Node.js 18+ (check: `node --version`)
- npm 9+

## 1. Install dependencies
```bash
npm install
```

## 2. Environment variables
The `.env.local` file already has working keys pre-configured.
If you want to use your own:

**Firebase** (https://console.firebase.google.com):
- Create/open project → Project Settings → Your apps → Web app → Config
- Enable Authentication → Email/Password
- Enable Firestore Database (start in test mode)

**Gemini** (https://aistudio.google.com/app/apikey):
- Create a free API key
- Add as `GEMINI_API_KEY=your_key` (NOT NEXT_PUBLIC_ prefix)

## 3. Run
```bash
npm run dev
```
Open http://localhost:3000

## 4. First use
1. Click "Get Started" → create an account
2. Fill in your profile (GPA, IELTS, target countries)
3. Click "Generate AI Roadmap" → Gemini builds your 8-month plan
4. Go to Universities to see personalized admission chances
5. Use Documents to generate SOP, CV, LOR with Gemini

## Architecture
- **Frontend**: Next.js 14 + TypeScript
- **Auth + DB**: Firebase (Authentication + Firestore)
- **AI**: Google Gemini 1.5 Flash via server-side API route (`/api/gemini`)
- **Styling**: Custom CSS (globals.css) + inline styles

## Firestore collections
- `users/{uid}` — profile data
- `chats/{id}` — AI chat history
- `documents/{id}` — generated SOPs/CVs/LORs
- `roadmap/{uid}` — 8-month roadmap + progress

## Why Gemini calls go through /api/gemini
Direct browser → Gemini API calls fail with CORS errors.
All AI calls go through the Next.js server route which has no CORS restrictions.
The `GEMINI_API_KEY` env var (without NEXT_PUBLIC_) is only accessible server-side.
