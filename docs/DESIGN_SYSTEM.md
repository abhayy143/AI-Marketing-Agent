# AI Growth Hacker Agent - Design System

## Design Philosophy
Inspired by the clean, deterministic interfaces of Linear, Vercel, Notion, and Stripe. The design prioritizes content density, extreme clarity, high contrast typography, and buttery-smooth micro-interactions.

- **Dark Theme First**: The default and primary experience is a deeply immersive dark mode.
- **Minimalistic**: Strip away all non-essential decorative elements. Borders should be barely visible (`border-white/10`).
- **Modern SaaS Look**: Use sleek typography, blurred backgrounds (Glassmorphism), and subtle glowing effects for focus states.
- **Premium Spacing**: Generous padding and margins (`p-6` to `p-8` for standard cards).
- **Soft Shadows**: Inner shadows for depth, and expansive, feathered drop shadows for pop-outs.
- **Rounded 2xl Cards**: Soft, approachable geometry on primary containers (`rounded-2xl`).

## 1. Colors (Tailwind Variables)
We use a customized, low-saturation gray palette for neutral surfaces, paired with vibrant, high-contrast accents.

### Base Colors (Dark Mode)
```css
:root {
  --background: 0 0% 3.9%;      /* #0a0a0a - Deep dark background */
  --foreground: 0 0% 98%;       /* #fafafa - Near white text */
  
  --card: 0 0% 5%;              /* #0d0d0d - Slightly lighter than bg */
  --card-foreground: 0 0% 98%;
  
  --popover: 0 0% 5%;
  --popover-foreground: 0 0% 98%;
  
  --primary: 0 0% 98%;          /* White buttons */
  --primary-foreground: 0 0% 9%;/* Dark text on white buttons */
  
  --secondary: 0 0% 10%;        /* Dark gray buttons/surfaces */
  --secondary-foreground: 0 0% 98%;
  
  --muted: 0 0% 12%;            /* For disabled/subtle backgrounds */
  --muted-foreground: 0 0% 63.9%;/* #a3a3a3 - Subtle text */
  
  --accent: 0 0% 14.9%;         /* Hover states */
  --accent-foreground: 0 0% 98%;
  
  --border: 0 0% 12%;           /* #1f1f1f - Extremely subtle borders */
  --input: 0 0% 12%;
  --ring: 0 0% 83.1%;           /* Focus ring color */
}
```

### Brand Accents
- **Primary Brand (Action)**: `bg-indigo-500` to `bg-indigo-600` (Used sparingly for primary SaaS CTAs).
- **Success (Green)**: `text-emerald-400 bg-emerald-400/10` (For "Published" or "Approved" badges).
- **Warning (Yellow)**: `text-amber-400 bg-amber-400/10` (For "Draft" or "Pending" states).
- **Destructive (Red)**: `text-rose-500 bg-rose-500/10` (For "Failed" or "Delete" actions).

## 2. Typography Scale
Using **Inter** or **Geist** (Vercel's font) for clean, sans-serif legibility.

- **Display**: `text-5xl font-semibold tracking-tighter` (Hero sections, massive metrics)
- **H1**: `text-3xl font-semibold tracking-tight` (Page Titles)
- **H2**: `text-2xl font-medium tracking-tight` (Section Headers)
- **H3**: `text-xl font-medium` (Card Titles)
- **Body Large**: `text-base font-normal text-foreground/90` (Main content)
- **Body Small**: `text-sm font-normal text-muted-foreground` (Secondary text, metadata)
- **Micro**: `text-xs font-medium uppercase tracking-wider text-muted-foreground` (Overlines, labels)

## 3. Layout Rules
- **Max Width**: Application content is constrained to `max-w-[1200px]` to maintain readability on ultrawide monitors.
- **Page Container**: `min-h-screen bg-background text-foreground antialiased selection:bg-primary selection:text-primary-foreground`.
- **Gaps**: Use strict multiples of 4px. Common gaps: `gap-2` (8px), `gap-4` (16px), `gap-6` (24px).

### Dashboard Grid Design
- **1-Column**: For standard feed views (e.g., Campaign post review list). `max-w-3xl mx-auto`.
- **2-Column (Side-by-Side)**: `<div className="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-8">` (Sidebar + Main Content).
- **Bento Grid (Metrics)**: `<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">` (Top-level dashboard stats).

## 4. Components & Styling

### Sidebar + Topbar Design
- **Sidebar**: Fixed width `w-[260px]`. Border right: `border-r border-border/50`. Background: `bg-background` (no separate card color, pure blending).
- **Sidebar Links**: `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all hover:bg-accent hover:text-accent-foreground text-muted-foreground`.
- **Active State**: `bg-accent text-foreground`.
- **Topbar**: Sticky header. Height `h-14`. Backdrop blur: `bg-background/80 backdrop-blur-md border-b border-border/50`.

### Cards
- **Base Style**: `rounded-2xl border border-white/[0.08] bg-card p-6 shadow-sm`.
- **Interactive Card (Hover)**: `transition-all duration-200 hover:bg-accent/50 hover:border-white/[0.12] hover:shadow-md cursor-pointer`.
- **Subtle Inner Glow**: Achieve with an inner box-shadow or an absolute positioned radial gradient for premium feel.

### Buttons (Shadcn UI Base)
- **Primary**: `bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm rounded-lg font-medium`. (Vercel style: high contrast black/white).
- **Secondary**: `bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded-lg`.
- **Outline/Ghost**: `border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-lg`.
- **Sizes**: Prefer `h-9 px-4 text-sm` for standard actions.

### Inputs
- **Base Style**: `h-10 rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2`.
- **Textareas**: Similar styling, `min-h-[100px]`.

## 5. Framer Motion Animation Rules
Keep animations deterministic, extremely fast, and strictly functional. Do not overuse spring animations.

### Page Transitions
```javascript
const pageVariants = {
  initial: { opacity: 0, y: 10, filter: "blur(4px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: { opacity: 0, y: -10, filter: "blur(4px)" }
};
const pageTransition = { duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }; // Linear.app style curve
```

### List Item Stagger (For Posts/Campaigns)
```javascript
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};
const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};
```

### Dialog/Modal Pop-outs
- **Animation**: Scale from `0.95` to `1.0` and fade in.
- **Backdrop**: `bg-background/80 backdrop-blur-sm`.
- **Duration**: `0.15s` ease-out.
