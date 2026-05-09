# AI Growth Hacker Agent - System Architecture

## Folder Structure (Next.js App Router)
```text
/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── signup/page.tsx
│   ├── (dashboard)/
│   │   ├── dashboard/page.tsx
│   │   ├── campaigns/[id]/page.tsx
│   │   └── settings/page.tsx
│   ├── api/
│   │   ├── agent/generate/route.ts
│   │   ├── agent/scrape/route.ts
│   │   ├── auth/session/route.ts
│   │   ├── buffer/oauth/route.ts
│   │   └── cron/schedule-posts/route.ts
│   ├── layout.tsx
│   └── page.tsx (Landing Page)
├── components/
│   ├── ui/ (shadcn components)
│   ├── dashboard/
│   ├── agent/
│   └── marketing/
├── lib/
│   ├── firebase/
│   │   ├── client.ts
│   │   └── admin.ts
│   ├── ai/
│   │   ├── openai.ts
│   │   └── prompts.ts
│   ├── buffer/
│   │   └── client.ts
│   └── utils.ts
├── types/
│   ├── index.ts
│   └── firestore.ts
├── public/
├── tailwind.config.ts
└── next.config.mjs
```

## Auth Flow (Client + Server)
1. **Client-side (Firebase Auth)**: 
   - User signs in using Firebase Auth (Email/Password or Google Provider) on the client.
   - Client retrieves an ID token using `getIdToken()`.
2. **Server-side Session (Firebase Admin)**:
   - Client sends the ID token to the `/api/auth/session` route.
   - Server verifies the token using `firebase-admin` and creates a session cookie.
   - `NextResponse` sets the session cookie with `HttpOnly`, `Secure`, and `SameSite=Strict`.
3. **Route Protection**:
   - Next.js Middleware checks for the presence and validity of the session cookie.
   - Valid sessions proceed to protected `/dashboard` routes.
   - Invalid or missing sessions redirect to `/login`.

## Firestore Collections Design
- **`users`**: `{ uid, email, displayName, bufferToken, plan, createdAt, updatedAt }`
- **`products`**: `{ id, userId, url, name, description, targetAudience, tone, createdAt }`
- **`campaigns`**: `{ id, productId, userId, status ('draft', 'active', 'completed'), generatedAt }`
- **`posts`**: `{ id, campaignId, userId, platform ('twitter', 'linkedin'), content, status ('pending_review', 'approved', 'scheduled', 'published', 'failed'), scheduledTime, bufferUpdateId }`

## API Route Design
- **`POST /api/agent/scrape`**: Accepts a URL, uses Cheerio to scrape `<title>`, `<meta>`, and text content. Returns parsed context.
- **`POST /api/agent/generate`**: Accepts product context. Calls OpenAI API using predefined prompt chains. Returns structured array of posts and saves them to Firestore as `draft`.
- **`GET /api/buffer/oauth`**: Handles Buffer OAuth redirect and stores token in the user's document.
- **`POST /api/buffer/schedule`**: Pushes an approved post to the user's Buffer queue and updates Firestore post status.
- **`GET /api/cron/schedule-posts`**: Secured via secret key. Polling endpoint to check for posts needing to be scheduled.

## Agent Execution Pipeline Design
1. **Trigger**: User initiates generation from dashboard with a product ID.
2. **Scraping Layer**: Server fetches product URL, strips HTML, and limits token length.
3. **Contextualization Layer (LLM)**: Distills the scraped text into a concise "Product Profile" (Value Prop, Audience, Key Features).
4. **Strategy Layer (LLM)**: Generates a 7-day content matrix (e.g., 2 educational, 3 promotional, 2 engaging).
5. **Drafting Layer (LLM)**: For each strategy node, generates specific platform-optimized copy. Uses `gpt-4o` with JSON mode to ensure structured array output.
6. **Storage**: Parsed JSON posts are batched and written to Firestore under a new `campaignId`.

## Background Scheduling Strategy
**Vercel Cron Jobs + Firebase Admin**
1. **Cron Setup**: Configure Vercel Cron (`vercel.json`) to hit `/api/cron/schedule-posts` every 15 minutes.
2. **Security**: The cron route requires an `Authorization: Bearer <CRON_SECRET>` header to prevent unauthorized triggers.
3. **Execution**:
   - The route queries Firestore for posts where `status == 'approved'` AND `scheduledTime <= now()`.
   - Iterates through the result set and calls the Buffer API to add each post to the user's queue.
   - Upon successful Buffer API response, updates the Firestore post `status` to `'scheduled'`.
   - Catches Buffer API errors and sets status to `'failed'` for user visibility.

## Security Rules Strategy for Firestore
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Utility function to check auth
    function isAuth() { return request.auth != null; }
    // Utility function to check ownership
    function isOwner(userId) { return isAuth() && request.auth.uid == userId; }

    match /users/{userId} {
      allow read, write: if isOwner(userId);
    }
    
    match /products/{productId} {
      allow read, write: if isOwner(resource.data.userId) || isOwner(request.resource.data.userId);
    }

    match /campaigns/{campaignId} {
      allow read, write: if isOwner(resource.data.userId) || isOwner(request.resource.data.userId);
    }

    match /posts/{postId} {
      allow read, write: if isOwner(resource.data.userId) || isOwner(request.resource.data.userId);
    }
  }
}
```

## Deployment Plan
1. **Frontend & API (Vercel)**:
   - Deploy the Next.js App Router project to Vercel.
   - Configure environment variables (`FIREBASE_ADMIN_PRIVATE_KEY`, `OPENAI_API_KEY`, `BUFFER_CLIENT_ID`, `CRON_SECRET`, etc.).
   - Enable Vercel Cron for automated background tasks.
2. **Database & Auth (Firebase)**:
   - Create Firebase project, enable Firestore (Native mode) and Authentication (Email/Password, Google).
   - Deploy Firestore Security Rules and Indexes using Firebase CLI.
3. **CI/CD**:
   - GitHub integration with Vercel for preview deployments on PRs and production deployments on `main`.
