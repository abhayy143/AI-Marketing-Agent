# AI Growth Hacker Agent 🚀

**An autonomous AI-powered marketing autopilot that scrapes your product's landing page, reverse-engineers your target audience, and builds a complete 30-day growth strategy.**

Built with Next.js 16 (App Router), Firebase Authentication, Firestore, and OpenAI.

---

## ✨ Features Built So Far

### 1. Robust Server-Side Architecture
- **Next.js 16 App Router**: Leveraging the latest Turbopack compilation and React Server Components for maximum performance.
- **Secure Firebase Auth System**: We bypassed insecure client-side auth state in favor of highly-secure **Firebase Admin Session Cookies** (`HttpOnly`, 5-day expiry).
- **Edge Protection**: Next.js Middleware instantly rejects unauthenticated visitors before they even hit the server components.
- **Firestore Database**: Complete NoSQL data modeling for user `projects`, heavily guarded by backend validation to ensure data privacy.

### 2. Premium "Dark Mode" SaaS UI
- **Design System**: Built around a strict, premium aesthetic inspired by Linear, Stripe, and Vercel. 
- **Component Primitives**: Utilizing **TailwindCSS v4** and **Shadcn/UI** for robust, accessible building blocks.
- **Micro-interactions**: Heavily layered with **Framer Motion** for smooth page transitions, staggered layout animations, and hover state interactions.

### 3. Phase 1: Product Understanding AI Agent
A highly specialized Node.js server module (`ProductUnderstandingAgent.ts`) that:
- Uses `cheerio` to autonomously crawl the user's provided Product URL and scrape the raw text payload.
- Injects the payload into an OpenAI Prompt leveraging **Structured Outputs (JSON mode)**.
- Accurately reverse-engineers the product's:
  - **Ideal Customer Profile (ICP)**
  - **Brand Tone & Voice**
  - **Core Solved Pain Points**
  - **SEO & Competitor Keywords**

### 4. Phase 2: Strategic Growth Planner AI Agent
A secondary agent module (`GrowthPlannerAgent.ts`) that consumes the intelligence gathered by Phase 1 to generate an actionable execution plan:
- A clear, measurable **30-Day Goal**.
- A detailed **Posting Strategy** and list of high-converting **Content Themes**.
- A structured **Weekly Schedule** visualized in the UI using a stunning, animated vertical timeline.

### 5. Seamless "Mock Mode" Development Fallback
Both AI agents are wrapped in an intelligent `try/catch` fallback mechanism. If the developer's OpenAI API Key is missing or has exceeded its billing quota, the backend gracefully catches the `429` error and returns highly-realistic Mock JSON Data. This allows for uninterrupted UI/UX development without spending a penny on API credits.

---

## 🛠️ Tech Stack Overview

- **Framework**: Next.js 16.2.6 (TypeScript)
- **Styling**: Tailwind CSS v4, Framer Motion
- **UI Components**: Shadcn/UI, Lucide React (Icons)
- **Database**: Firebase Firestore
- **Authentication**: Firebase Client SDK + Firebase Admin SDK (Session Cookies)
- **AI Processing**: OpenAI Node SDK (`gpt-4o-mini`)
- **Web Scraping**: Cheerio

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
Create a `.env.local` file in the root directory and add your Firebase and OpenAI credentials:

```env
# Firebase Client (Public)
NEXT_PUBLIC_FIREBASE_API_KEY="your-api-key"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="your-project-id"
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="your-project.firebasestorage.app"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
NEXT_PUBLIC_FIREBASE_APP_ID="your-app-id"

# Firebase Admin (Secret - For issuing secure Session Cookies)
FIREBASE_CLIENT_EMAIL="firebase-adminsdk-...@gserviceaccount.com"
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# OpenAI API Key (Secret)
OPENAI_API_KEY="sk-your-openai-secret-key"
```

### 3. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
