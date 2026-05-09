# AI Growth Hacker Agent - MVP Blueprint

## Vision
To democratize growth marketing by providing solo founders, indie hackers, and early-stage startups with an AI-powered agent that autonomously creates, schedules, and optimizes their product marketing content.

## Problem Statement
Founders and small teams lack the time, resources, or expertise to maintain a consistent, high-quality marketing presence across multiple channels. Hiring a growth marketer is expensive, and manual content creation is a major time sink that distracts from product development.

## Target Users (ICP)
- **Solo Founders & Indie Hackers**: Need to launch and grow products but have zero marketing budget.
- **Early-Stage SaaS Startups**: Have small teams and need to establish initial traction and consistent top-of-funnel traffic.
- **Side Hustlers**: Building projects on weekends and need automated marketing while they work full-time jobs.

## MVP Features ONLY
1. **Product URL Ingestion**: User pastes their website URL.
2. **Automated Scraping & Context Extraction**: System scrapes the URL to understand the product's value proposition, target audience, and key features.
3. **Content Generation Engine**: AI generates a weekly batch of marketing content (tweets, LinkedIn posts).
4. **Content Review & Edit UI**: Simple dashboard for users to review, edit, or regenerate specific posts.
5. **One-Click Scheduling**: Integration to schedule approved posts to connected social accounts.
6. **Basic Auth & User Profiles**: Account creation and management.

## User Flow
1. **Onboarding**: User signs up via Email or Google Auth.
2. **Connection**: User connects their Buffer account.
3. **Product Input**: User enters their product's landing page URL and optional target audience/tone details.
4. **Processing**: System indicates it's analyzing the product and generating the first campaign.
5. **Review**: User lands on the "Campaign Dashboard" to review generated posts for the upcoming week.
6. **Action**: User edits posts if necessary and clicks "Approve & Schedule."
7. **Confirmation**: Posts are sent to Buffer queue.

## Agent Flow
1. **Input Trigger**: URL received from the user.
2. **Context Gathering**: 
   - Scrape website text content.
   - Summarize into a "Product Knowledge Base" (Core value, features, target audience).
3. **Strategy Generation**: 
   - Prompt LLM to create a 7-day content strategy (e.g., 2 educational posts, 1 feature highlight, 1 behind-the-scenes).
4. **Content Creation**:
   - For each strategy item, prompt LLM to generate the actual post copy optimized for Twitter and LinkedIn.
5. **Formatting**:
   - Parse LLM output into a structured JSON array of posts.
6. **Delivery**:
   - Save to database for user review.

## Firestore Data Model

### Users Collection (`users`)
- `uid` (string, document ID)
- `email` (string)
- `createdAt` (timestamp)
- `bufferAccessToken` (string)
- `plan` (string: "free", "pro")

### Products Collection (`products`)
- `productId` (string, document ID)
- `userId` (string, reference)
- `url` (string)
- `name` (string)
- `description` (string)
- `targetAudience` (string)
- `tone` (string)
- `createdAt` (timestamp)

### Campaigns Collection (`campaigns`)
- `campaignId` (string, document ID)
- `productId` (string, reference)
- `userId` (string, reference)
- `status` (string: "draft", "scheduled", "published")
- `generatedAt` (timestamp)

### Posts Collection (`posts`)
- `postId` (string, document ID)
- `campaignId` (string, reference)
- `platform` (string: "twitter", "linkedin")
- `content` (string)
- `scheduledTime` (timestamp)
- `status` (string: "pending_review", "approved", "scheduled", "failed")

## Required Integrations
1. **OpenAI API (GPT-4o)**: For summarizing scraped content, generating strategies, and writing social posts.
2. **Buffer API**: For simplified scheduling to multiple platforms without dealing with individual Twitter/LinkedIn API approvals for the MVP.
3. **Cheerio / Puppeteer**: For basic web scraping to ingest product URLs.
4. **Firebase Auth / NextAuth**: For user authentication.

## UI Pages
1. **Landing Page**: Value prop, how it works, and login/signup CTA.
2. **Auth Pages**: Login / Signup / Forgot Password.
3. **Dashboard (Empty State)**: Input field for Product URL.
4. **Loading State**: Entertaining progress indicators while the agent scrapes and generates.
5. **Campaign Review**: Main view showing generated posts in a list/calendar format with edit and approve buttons.
6. **Settings**: Manage connected Buffer account, subscription plan, and default AI tone.

## MVP Build Plan (14 Days)
- **Days 1-2**: Project setup, Next.js scaffolding, Firebase/Firestore setup, Auth integration.
- **Days 3-4**: Build the Scraper and Context Extraction pipeline (Cheerio + OpenAI).
- **Days 5-6**: Build the Content Generation prompt chain (Strategy + Post creation).
- **Days 7-8**: Develop the UI (Dashboard, Input form, Campaign Review).
- **Days 9-10**: Integrate Buffer API for scheduling.
- **Days 11-12**: Connect front-end to back-end, wire up full user and agent flows.
- **Days 13-14**: Testing, bug fixing, landing page copy, and deployment.

## Pricing Tiers
- **Hobby (Free)**: 1 Product, 1 platform (Twitter), 3 posts/week.
- **Growth ($19/mo)**: 3 Products, multi-platform, 14 posts/week, custom tones.
- **Agency ($49/mo)**: 10 Products, multi-platform, unlimited posts, priority generation.

## Risks + Mitigations
- **Risk**: Low-quality or generic AI content.
  - *Mitigation*: Invest heavily in prompt engineering. Require users to input a specific "tone" and target audience alongside the URL. Keep the human in the loop for the MVP.
- **Risk**: Scraping blocked by target URLs.
  - *Mitigation*: Fall back to asking the user to manually paste their product description if the scrape fails.
- **Risk**: Buffer API limitations or approval delays.
  - *Mitigation*: Design the system so users can easily copy-paste content to their clipboards as a fallback.

## Post-MVP Roadmap
1. **Direct Social API Integrations**: Remove Buffer dependency for better margins and analytics.
2. **Performance Analytics Loop**: Feed engagement data back into the LLM to optimize future posts.
3. **Image/Video Generation**: Auto-generate visuals using DALL-E 3 or Fal.ai to accompany posts.
4. **Competitor Monitoring**: Agent tracks competitor URLs and suggests differentiation posts.
5. **Multi-Channel Expansion**: Add Reddit, HackerNews, and SEO blog post generation.
