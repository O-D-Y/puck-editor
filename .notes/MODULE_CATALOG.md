# Document Details
**Last Updated:** 2026-01-29

# MODULE CATALOG (SSOT)

> This is the canonical list of **installable modules** and their names.
> - Other docs must not invent new module names.
> - If a feature appears in creator UI/navigation as an **installed thing**, it must exist here with a Status.
> - Aliases listed here should be phased out in favor of Canonical Name.
>
> Not included here (by design):
> - **Built-in Blocks** (see `BUILT-IN_BLOCKS.md`)
> - **Platform Capabilities** (see `PLATFORM_CAPABILITIES.md`)
> - **Internal Components** (platform-only implementation details)

---

## Legend
- **Surfaces:** Site / Dashboard / Workspace / User
- **Tier:** Free / Verified / Pro / Staff-only
- **Status:** MVP / Planned / Exploratory / Internal

---

## A) Core Modules

| Canonical Module | Aliases Seen in Docs | Category | Surfaces | Tier | Status | Notes |
|---|---|---|---|---|---|---|
| Subscription Plans | Memberships, Pricing Plans | Monetization | Site, Dashboard, User | Free | MVP | Creates subscriptions + entitlements; gates access across modules. |
| Posts | Blog, Post Feed | Content | Site, Dashboard | Free | MVP | “Blog” is a presentation; “Posts” is the underlying content module. |
| Library | Files, File Share, Digital Downloads (partial) | Content/Commerce | Site, Dashboard, User | Free | MVP | Gated file bundles and user library view; delivery via entitlements. |
| Media Gallery | Photo Gallery | Content | Site, Dashboard | Free | MVP | Photos/media presentation + optional entitlement gating. |
| Live Chat | Support Chat, Chat | Community | Site, Dashboard, User | Free | MVP | Visitor-to-creator support widget + inbox. Not Discord-style channels. |
| Community Groups | Groups, Forums | Community | Site, Dashboard, User | Free | MVP | Group spaces. Can support “Forum mode” and later channels. |

---

## B) Pro Content Modules

| Canonical Module | Aliases Seen in Docs | Category | Surfaces | Tier | Status | Notes |
|---|---|---|---|---|---|---|
| Reader | Reader (Pro Widget) | Content | Site, Dashboard, User | Pro | MVP | Longform reading experience gated by entitlements. |
| Video | Video Player (Pro Widget) | Content | Site, Dashboard, User | Pro | MVP | Gated video surface. MVP can start embed-first; native hosting/transcoding is planned. |
| Audio | Music, Music Player (Pro Widget) | Content | Site, Dashboard, User | Pro | MVP | Gated audio surface. MVP can start embed-first; native hosting/transcoding is planned. |

---

## C) Commerce Modules

| Canonical Module | Aliases Seen in Docs | Category | Surfaces | Tier | Status | Notes |
|---|---|---|---|---|---|---|
| Pay Button | Tip Jar | Monetization | Site, Dashboard, User | Free | Planned | Preset checkouts: tip, donation, PWYW, unlock. Site placement is a block. |
| Stretch Goals | Goals | Monetization | Site, Dashboard | Free | Planned | Funding/supporter goals tied to real platform metrics. |
| Forms | Surveys, Polls | Utility | Site, Dashboard | Free | Planned | Forms engine UI. Polls are a form template/field type, not a separate module. |
| Shop | Store, eCommerce Shop | Commerce | Site, Dashboard, User | Pro | Planned | Products + checkout + orders. Digital delivery integrates with Library/entitlements. |
| Online Programs | Courses | Education | Site, Dashboard, User | Pro | Planned | Structured lessons + progress gated by entitlements. |
| Product Reviews | Reviews | Commerce | Site, Dashboard | Pro | Planned | Reviews for Shop items (and optionally Programs later). |

---

## D) Future Service Modules

| Canonical Module | Aliases Seen in Docs | Category | Surfaces | Tier | Status | Notes |
|---|---|---|---|---|---|---|
| Appointment Booking | Bookings | Services | Site, Dashboard, User | Pro | Planned | Scheduling, availability, reminders; payments optional. |
| Events & Tickets | Tickets | Events | Site, Dashboard, User | Pro | Planned | Ticket sales + check-in tools. |
| Services Catalog | Services | Services | Site, Dashboard, User | Pro | Planned | Service listings + inquiries; may integrate Booking later. |

---

## E) Community Extensions (Installable)

| Canonical Module | Aliases Seen in Docs | Category | Surfaces | Tier | Status | Notes |
|---|---|---|---|---|---|---|
| Messaging | DMs, Direct Messages | Community | Site, Dashboard, User | Free | Planned | Identity-required direct messaging (member ↔ creator; later member ↔ member). |

> Note: Comments/Likes/Views are **Platform Capabilities** (“Engagement”), not installable modules.

---

## F) Growth & Loyalty (Later)

| Canonical Module | Aliases Seen in Docs | Category | Surfaces | Tier | Status | Notes |
|---|---|---|---|---|---|---|
| Loyalty Program | Loyalty | Growth | Site, Dashboard, User | Free/Pro | Exploratory | Points/badges/rewards; must align with entitlements; fraud risk. |
| Referral Program | Referrals | Growth | Site, Dashboard, User | Free/Pro | Exploratory | Referral tracking + rewards; fraud risk + cooldowns. |

---

## G) Planned but Not Committed

| Canonical Module | Aliases Seen in Docs | Category | Surfaces | Tier | Status | Notes |
|---|---|---|---|---|---|---|
| Livestream | Replays | Content | Site, Dashboard, User | Pro | Exploratory | Keep exploratory until infra/cost/compliance is decided. |

---

## H) Internal (Platform Only)

| Internal Component | Aliases Seen in Docs | Notes |
|---|---|---|
| Account & Identity UI | Member Area | Centralized user account surface; not an installable module. Site uses blocks/links into it. |
| Ads Integration | Google Ads Integration (Internal) | Platform monetization, not creator-facing. |
| Editor Engine | TipTap (Internal Widget) | Content editor component; not a creator module. |

---

# MODULE LIST

## A) Core Modules

### Subscription Plans
Sell recurring access (subscriptions) that grant entitlements across your domain.

#### What you can do
- Create monthly/annual plans (and free “follow” style plans if enabled later)
- Define perks as entitlements (posts, pages, files, groups, media, discounts, etc.)
- Offer upgrades/downgrades, cancelation rules, grace periods
- Show plan cards anywhere (homepage, paywall pages, checkout entry points)
- Optional trials / promo codes later (keep MVP clean)

#### Gating & entitlements
- Plans create Subscriptions which grant Entitlements.
- All gating on the site, dashboard, and API uses entitlements as the source of truth.

#### Where it lives
- Site: plan cards + checkout entry
- Dashboard: plan setup + performance
- User: manage subscription(s)

#### Non-goals
- Not a “site-wide paywall switch” — creators choose what to gate.
- Not tied to a single content type (works across modules).

---

### Posts
Publish updates (text + media) in a feed-style format.

#### What you can do
- Write posts with attachments (uploaded or embedded)
- Organize with tags/collections
- Schedule posts (optional MVP), drafts, revisions
- Gate per-post by entitlement (subscription tier, PPV, etc.)

#### Gating & entitlements
- A Post is an Item. Gating checks entitlements for the viewer.

#### Where it lives
- Site: feed + post pages
- Dashboard: create/manage posts + analytics

#### Non-goals
- Not “SEO blog marketing suite” copy; keep it creator-focused and modular.

---

### Library
A gated file library for downloads, sharing, and bundles.

#### What you can do
- Upload files and organize folders/bundles
- Gate folders or bundles by entitlement (plan tiers, PPV unlocks)
- Offer “Digital Downloads” via file bundles (MVP-friendly)
- Optional member uploads later (high abuse risk — keep controlled)

#### Gating & entitlements
- Downloads are protected by entitlement checks (site + API + signed URLs).

#### Where it lives
- Site: file library + download pages
- Dashboard: uploads, folders, access rules, usage
- User: “your library” view for purchased/gated files

#### Non-goals
- Not general-purpose public file hosting / hotlink mirror (Fair Use policy controls this).

---

### Media Gallery
Present photos/media in a clean gallery layout with optional gating.

#### What you can do
- Create galleries (albums/collections)
- Choose layouts (grid, masonry, slideshow)
- Add captions, ordering, featured sets
- Gate entire galleries or specific items by entitlement
- Optional download controls (creator-configurable)

#### Gating & entitlements
- Gallery items can be public or entitlement-gated like any other Item.

#### Where it lives
- Site: gallery pages/blocks
- Dashboard: manage galleries + analytics

#### Non-goals
- “Image protection” is best-effort, not a promise of perfect anti-scrape.

---

### Live Chat
Real-time chat for visitors and members (with escalation paths).

#### What you can do
- Visitor → creator chat (lead/support style)
- Member chat with identity + history
- Saved replies, availability status, away message
- Optional intake form before chat (spam control)
- Basic moderation tools (block/report)

#### Gating & entitlements
- “Members-only chat” is entitlement-gated (e.g., only Tier 2+ can message).

#### Where it lives
- Site: chat widget
- Dashboard: inbox + settings
- User: chat history

#### Non-goals
- Not a full Discord replacement (groups/forums/messaging scale separately).

---

### Community Groups
Member spaces for posts, discussion, and community roles.

#### What you can do
- Create multiple groups with privacy levels (public / members / specific entitlements)
- Post feed messages, threads, announcements, pinned items
- Assign group access rules (tie access to plans or purchases)
- Light moderation: roles, reports, bans, post removal

#### Gating & entitlements
- Group membership can be entitlement-based (auto-join on subscription).

#### Where it lives
- Site: group pages
- Dashboard: group creation + moderation + analytics
- User: group participation

#### Non-goals
- Not “events + courses baked in” — those integrate later via entitlements.

---

## B) Pro Content Modules

### Reader
A focused reading experience for long-form content with progress tracking.

#### What you can do
- Publish chapters/sections (scroll or pagination)
- Remember progress per user
- Typography themes (light/dark/sepia)
- Gate books/chapters by entitlement
- Optional offline/export later (careful with piracy implications)

#### Gating & entitlements
- Reader items are gated like any other Item; progress is per-user.

#### Where it lives
- Site: reader view
- Dashboard: manage reader content + analytics
- User: continue reading

#### Non-goals
- Not “upload PDFs and call it a reader” — this is a real reading UI.

---

### Video
Host or embed video with access control and commerce hooks.

#### What you can do
- Publish video items (upload later, embed first if needed)
- Gate by subscription or PPV
- Track watch metrics (views, watch time, completion)
- Support multiple quality levels later (costly; plan for it)

#### Gating & entitlements
- Entitlement-gated playback + signed delivery when hosted.

#### Where it lives
- Site / User: playback
- Dashboard: library + analytics

#### Non-goals
- Not committing to livestream/transcoding/4K at MVP unless infra is ready.

---

### Audio
Play audio with albums/playlists and gated access.

#### What you can do
- Create tracks, albums, playlists
- Gate albums/tracks by entitlement
- Track plays, skips, saves
- Support downloads as a separate entitlement (optional)

#### Gating & entitlements
- Playback is entitlement-checked; downloads are stricter (separate rule).

#### Where it lives
- Site / User: playback
- Dashboard: library + analytics

#### Non-goals
- Not a DSP distribution tool (Spotify/Apple distribution is out of scope).

---

## C) Commerce & Utility Modules

### Pay Button
A fast checkout button for tips, donations, PWYW, or unlocks.

#### What you can do
- Tip / donate (one-time)
- Pay-what-you-want (one-time or recurring if enabled)
- “Unlock this item” (creates a PPV purchase + entitlement)
- Optional anonymous tips (privacy feature)

#### Gating & entitlements
- Tips may grant no entitlements (default) or optionally grant a small perk.
- Unlock mode grants an entitlement to a specific Item/bundle.

#### Where it lives
- Site: button embed anywhere
- Dashboard: configure presets + receipts + analytics
- User: receipts/history

#### Non-goals
- Not a full store/cart (that’s Shop).

---

### Stretch Goals
Public goals tied to real platform metrics (subs, revenue, etc.).

#### What you can do
- Create goals with milestones and rewards
- Link progress to metrics (MRR, subs, sales) or manual counters
- Display progress blocks on site
- Notify supporters when milestones hit

#### Gating & entitlements
- Rewards can be informational (“we hit it!”) or entitlement-based (“Tier 2 gets X”).

#### Where it lives
- Site: goal display
- Dashboard: goal setup + analytics

#### Non-goals
- Not a crowdfunding escrow system (no complex funds custody at MVP).

---

### Forms
Collect structured submissions (lead capture, requests, surveys).

#### What you can do
- Build forms with fields + conditional logic (later)
- Polls: single-select, multi-select,  “show results”
- Route submissions to email/dashboard
- Basic anti-spam controls

#### Gating & entitlements
- Forms can be public or members-only via entitlement gating.

#### Where it lives
- Site: form blocks/pages
- Dashboard: builder + submissions inbox

#### Non-goals
- Not replacing Typeform/Google Forms on day one.

---

### Shop
Sell products (digital and physical) with orders, payments, and fulfillment.

#### What you can do
- Product catalog + variants
- Digital goods can deliver via entitlements + file bundles
- Physical goods: shipping rules, inventory, taxes (later)
- Coupons/discounts (later)
- Order history + receipts

#### Gating & entitlements
- Purchases create entitlements (downloads, access, perks) when relevant.
- Order/Payment/Purchase are distinct objects.

#### Where it lives
- Site: storefront + product pages + cart/checkout
- Dashboard: products, orders, fulfillment, analytics
- User: order history + downloads/library

#### Non-goals

---

### Online Programs
Structured courses/programs with progress + gated lessons.

#### What you can do
- Programs → modules → lessons
- Track progress per user
- Gate enrollment by entitlement (purchase or subscription)
- Integrate with Posts/Files/Video/Reader as lesson content types

#### Gating & entitlements
- Program access is entitlement-based; progress is per-user.

#### Where it lives
- Site/User: course player
- Dashboard: curriculum builder + analytics

#### Non-goals
- Not a full LMS ecosystem (SCORM, enterprise compliance) at MVP.

---

### Product Reviews
Reviews/ratings for shop items (with moderation controls).

#### What you can do
- Ratings + text reviews + photos (optional)
- Review eligibility rules (must have purchased)
- Creator moderation queue + reporting
- Basic SEO-friendly structured data later (optional)

#### Gating & entitlements
- Only verified purchasers can review (purchase-linked rule).
- Reviews are public by default, but moderation can gate publishing.

#### Where it lives
- Site: product pages
- Dashboard: review moderation + analytics

#### Non-goals
- Not open review spam farms; must be purchase-linked.

---


## D) Future Service Modules

### Appointment Booking
Let fans book time with a creator (1:1 or group) and pay when required.

#### What you can do
- Availability rules + buffers
- Booking confirmation + reminders
- Optional deposits/prepay (later)
- Staff calendars later (teams)

#### Gating & entitlements
- Booking access can be entitlement-gated (e.g., Tier 3 gets monthly call).

#### Where it lives
- Site
- Dashboard
- User

#### Non-goals
- TBD

---

### Events & Tickets
Sell tickets or RSVPs to online/in-person events.

#### What you can do
- Ticket types + limits
- Check-in list / QR later
- Pay-what-you-want tickets (optional, matches your monetization stance)

#### Gating & entitlements
- Ticket purchase grants entitlement to attend / view replay if offered.

#### Where it lives
- Site
- Dashboard
- User

#### Non-goals
- TBD

---

### Services Catalog
List services and capture inquiries (booking/payment can integrate later).

#### What you can do
- Service listings + intake
- Quote/invoice later if you want it
- Route leads into dashboard pipeline

#### Gating & entitlements
- Services can be public; premium services can be members-only.

#### Where it lives
- Site
- Dashboard
- User

#### Non-goals
- TBD

---

## E) Growth & Loyalty (Later)

### Loyalty Program
- Reward repeat supporters with points/badges/perks (fraud-sensitive).

#### What you can do
- Earn points on purchases/subscriptions
- Redeem for discounts/perks (entitlement grants)
- Needs anti-abuse controls before launch

---


### Referral Program
- Track referrals and reward them (also fraud-sensitive).

#### What you can do
- Referral links + conversion tracking
- Rewards as discounts or entitlements
- Requires fraud detection + cooldowns

---

## F) Planned but Not Committed

### Livestream
Live video + replays (high infra + compliance cost; treat as exploratory).

If built: entitlement-gated access, replay entitlement, chat moderation
If not built: support embeds as the safe default

---

## G) Internal (Platform Only)

### Google Ads Integration (Internal)
Platform monetization system that never injects ads into creator domains.

---

### Editor Engine
Internal editing component (not a creator-facing “module”).