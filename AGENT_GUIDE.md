# WorkPlates — AI Agent Context Guide

> This document provides full context for any AI agent working on the WorkPlates codebase.

---

## What is WorkPlates?

WorkPlates is a **mobile-first B2B partnership matching platform** for local businesses. Think "Tinder for B2B" — business owners swipe through AI-generated partnership opportunities, accept strategies, and get recommended lending products when growth requires capital.

**Client:** FourLeaf Federal Credit Union  
**Target users:** 300+ BOLI (Business of Long Island) award winners  
**Revenue model:** Build contract + maintenance + rev share on lending referrals

---

## Core UX Flow

```
Claim Profile (3 fields, 15 sec)
    ↓ AI scrapes 40+ data points
Complete Profile (34 fields total across 5 tiers, ~8 min)
    ↓ AI infers 200+ data points
Match Feed (scrollable card feed)
    ↓ Tap "I'm Interested" on a card
Strategy View (recommended partnership steps)
    ↓ Accept strategy
Lending Recommendation (only if strategy requires capital)
    ↓ "Connect me" or "Not now"
FourLeaf processes lending referral
```

**Critical:** Lending NEVER appears without a business context. Users must:
1. Scroll through partnership opportunities in the feed
2. Tap "I'm Interested" on a card
3. See and accept a strategy
4. ONLY THEN see lending — and only if the strategy requires investment

---

## Architecture

### Stack
- **Framework:** Next.js 15 (App Router)
- **Styling:** Tailwind CSS v4
- **Deploy target:** Vercel
- **Database:** Supabase (Postgres + Auth) — not yet connected
- **AI:** Will use structured prompts to generate correlation analysis and strategies

### Route Structure

| Route | Purpose | Auth |
|---|---|---|
| `/` | Home — app entry, quick actions | Public |
| `/match` | Scrollable B2B match feed | Authenticated |
| `/claim` | 5-tier progressive profile intake | Authenticated |
| `/profile` | Business owner profile + digital health | Authenticated |
| `/admin` | FourLeaf lender dashboard | Admin only |

### Components

| Component | Location | Purpose |
|---|---|---|
| `BottomNav` | `src/components/BottomNav.jsx` | iOS-style bottom tab bar |

### Key CSS Classes

| Class | Purpose |
|---|---|
| `.card` | Glass-style card with subtle border |
| `.swipe-card` | Touch-optimized card for match screen |
| `.pill` / `.pill-emerald` / `.pill-amber` / `.pill-zinc` | Status badges |
| `.gradient-text` | Emerald→blue→purple gradient text |
| `.action-btn` | Circular touch-responsive button (swipe actions) |
| `.glow-emerald` / `.glow-gold` | Subtle box-shadow glow effects |
| `.animate-slide-up` / `.animate-fade-in` | Entry animations |

---

## Design Principles

### Mobile-Only (Currently)
- **Max width:** `max-w-md` (448px) centered
- **No desktop breakpoints** — design for 375-428px portrait
- **Bottom nav** instead of top nav
- **Overflow hidden** on body — app feel, no browser scroll bounce
- **Hidden scrollbars** on main content
- **`safe-area-inset-bottom`** for iOS notch devices
- **Touch targets:** minimum 44px, action buttons 64-80px
- **Active states:** `active:scale-[0.97]` for tactile feedback

### Visual Language
- **Dark mode only** — zinc-950 background
- **Glassmorphism cards** — rgba(255,255,255,0.03) with subtle borders
- **Emerald** = positive/primary actions
- **Amber/Gold** = lending/financial
- **Blue** = informational
- **Purple** = premium/completion

---

## Business Intelligence Schema

The platform uses a 481-field business intelligence schema. Fields are tagged by source:

| Tag | Meaning | Count |
|---|---|---|
| 🟢 OWNER | Business owner provides directly | ~95 |
| 🔵 INCENTIVIZED | Gamified prompt motivates sharing | ~30 |
| 🟡 INFERRED | AI derives from other data | ~120 |
| 🔴 DEEP | Professional analysis required | ~45 |

### Intake Tiers (Progressive Reveal)

| Tier | Fields | Time | AI Infers | Reward |
|---|---|---|---|---|
| 0 | 3 | 15 sec | ~40 fields | Digital health snapshot |
| 1 | 5 | 60 sec | ~20 more | Category comparison |
| 2 | 10 | 2-3 min | ~40 more | 3 growth opportunities |
| 3 | 10 | 3 min | ~20 more | Partner matches |
| 4 | 6 | 2 min | ~30 more | Business value estimate |

**Total: 34 owner fields → 200+ AI-inferred fields. 1:6 leverage ratio.**

---

## B2B Correlation Engine

The matching engine evaluates business pairs across 5 dimensions:

| Dimension | Weight | What it measures |
|---|---|---|
| Customer | 30% | Customer journey adjacency, shared demographics |
| Operational | 25% | Vendor gap ↔ capability matches |
| Geographic | 20% | Proximity, same corridor, catchment overlap |
| Network | 15% | Shared referral sources, hub-spoke dynamics |
| Financial | 10% | Complementary cash flow, growth-chain dynamics |

### Key Rules
- Every `signals[]` entry must cite a specific schema field
- `estimated_impact` only if derivable from data
- Every opportunity must have at least one `risk_factor`
- Lending triggers require qualification gate: profile ≥50%, revenue populated, years ≥2, growth intent ≠ "winding down"

---

## Lending Integration

Lending is embedded, not pushed. The flow:

1. User swipes right on a B2B opportunity
2. Strategy modal shows recommended partnership steps + investment needed
3. User accepts strategy
4. **IF** strategy requires capital AND user passes qualification gate → lending recommendation surfaces
5. User clicks "Connect Me" or "Not Right Now"
6. Interested → generates referral packet for FourLeaf lending team

### Qualification Gate (ALL must pass)

| Gate | Rule |
|---|---|
| Profile completeness | ≥ 50% |
| Revenue | Must be populated |
| Years in business | ≥ 2 |
| Growth intent | NOT "winding_down" |

### Confidence Tiers

| Tier | Meaning |
|---|---|
| `qualified` | Meets all criteria with verified data |
| `pre-qualified` | Meets criteria with estimated data |
| `signal_only` | Behavioral signals suggest interest |

---

## Development Priorities

### Phase 1: Current (Scaffold)
- [x] Next.js project with all core pages
- [x] Mobile-first UI with Tinder-style matching
- [x] Demo data for all pages
- [ ] Supabase schema + auth

### Phase 2: Data
- [ ] BOLI winner scraper (Google Places, PageSpeed, HTTP)
- [ ] Supabase schema deployment
- [ ] Digital health score computation

### Phase 3: AI Integration
- [ ] Correlation engine (structured AI prompts)
- [ ] Strategy generation
- [ ] Lending product matching

### Phase 4: Polish
- [ ] Enhanced card interactions (expand/collapse, animations)
- [ ] PWA manifest + service worker
- [ ] Push notifications for new matches

---

## File Reference

Full platform spec: See `boli_platform_spec.md.resolved` in the project's design artifacts.

### Demo Data Locations
- Match cards: `src/app/match/page.js` (demoMatches array)
- Business profile: `src/app/profile/page.js` (demoBusiness object)
- Admin pipeline: `src/app/admin/page.js` (pipeline array)
- Claim fields: `src/app/claim/page.js` (tiers array)

When connecting to Supabase, replace these demo objects with queries.
