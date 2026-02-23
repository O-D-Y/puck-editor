# Document Details

**Last Updated:** 2026-02-20

# DOMAIN WORKSPACE — OVERVIEW

The Domain Workspace began as a built‑in web editor, but has since evolved into a standalone application that supports both independent web development and embedded workflows.

Its purpose is to operate either as a separate tool or as an integrated component of the broader creator platform, giving creators full control over the experience of their website.

The Domain Workspace has **two modes**, each representing a different way to build and manage a creator's domain:

## 1. Visual Builder (using Puck)
Drag‑and‑drop, block‑based, no‑code.

## 2. Source Editor (Manual coding + file editor + preview)
Full control for developers or advanced creators.

## Headless Connector (External site connected to your platform)
Creators host their own site elsewhere but integrate your modules via API/SDK. While not a full mode like the other two, this feature will allow creators to connect their external sites to the platform’s API.

All modes share:
- The same **module system**
- The same **domain settings**
- The same **publishing pipeline**
- The same **analytics and business logic**

This keeps the system coherent and scalable.

---

# DOMAIN WORKSPACE — TOP‑LEVEL NAVIGATION

```
Domain Workspace
│
├── Visual Builder
├── Source Editor (File Editor)
├── Headless Connector (Integration)
│
├── Pages
├── Block Library / Module Blocks
├── Theme & Global Styles
├── Preview
└── Publish
```

Creators switch modes using a **Mode Switcher** at the top of the workspace.

---

# 1. Visual Builder

This is the no‑code, drag‑and‑drop experience.

## Core Features
- Drag‑and‑drop blocks
- Page list (Home, About, Posts, Shop, Custom pages)
- Block Library (modules as blocks)
- Block settings panel
- Global theme editor
- Desktop/tablet/mobile preview
- Undo/redo
- Autosave
- Publish button

## Block Library

The Block Library has two buckets:

### A) Module Blocks (depends on installed modules)
Only modules listed in `MODULE_CATALOG.md` can appear here.

Examples:
- Subscription Plans Block
- Posts Block
- Library Block
- Media Gallery Block
- Live Chat Block
- Community Groups Block
- Tip Jar Block
- Stretch Goals Block (Planned)
- Pay Button Block (Planned)
- Forms Block (Planned)
- Messaging Block (Planned)
- Shop Blocks (Planned, Pro)
- Reader Block (Pro)
- Video Block (Pro)
- Music Block (Pro)
- Livestream Block (Exploratory, Pro)

### B) Built-in Blocks (always available)
These are **not modules** and never appear in the Module Manager.

Examples:
- Rich Text
- Image
- Embed (iframe/script allowlist)
- Button/Link
- Divider / Spacer
- Custom HTML
- Time/Countdown

> Engagement (Comments/Reactions/Views) is a **Platform Capability**. It shows up as toggles/settings on relevant module blocks (e.g., Posts), not as its own block.

## Block Settings Panel
When a block is selected:
- Layout options
- Style options
- Module‑specific settings
- Visibility rules
- Animation (optional)

## Who This Mode Is For
- Most creators
- Non‑technical users
- Creators who want a polished site quickly

---

# 2. Source Editor (Manual Coding + File Editor)

This is the advanced mode for creators who want full control.

## Core Features
- File explorer
- Code editor (HTML, CSS, JS, templating)
- Live preview
- Version history
- Git‑style commit messages
- Asset manager
- Module API reference
- Error console

## File Structure Example
```
/public
  index.html
  about.html
  posts.html
/assets
  styles.css
  script.js
/modules
  subscription.js
  shop.js
  comments.js
```

## Module Integration
Modules expose:
- **JS SDK**
- **HTML snippets**
- **API endpoints**
- **Web components**

Example:
```
<creator-subscriptions module-id="123"></creator-subscriptions>
```

## Who This Mode Is For
- Developers
- Technical creators
- Teams with web designers
- Creators who want a fully custom site

---

# 3. Headless Connector (External Site Integration)

Creators host their site elsewhere (WordPress, Webflow, custom React app) and connect your platform to it.

## Core Features
- API keys
- Webhooks
- Module embed codes
- JS SDK
- OAuth integration
- Domain verification
- Module installation instructions

## Module Integration Options
- **Embed codes** (iframe or script)
- **JS SDK**
- **REST API**
- **GraphQL API** (optional)
- **Webhooks** (new subscriber, purchase, etc.)

## Example Embed
```
<script src="https://cdn.yourplatform.com/sdk.js"></script>
<div id="creator-subscriptions"></div>
<script>
  CreatorPlatform.mount('creator-subscriptions', { creatorId: 'abc123' })
</script>
```

## Who This Mode Is For
- Creators with existing websites
- Agencies
- Developers
- Brands

---

# SHARED WORKSPACE FEATURES (All Modes)

Regardless of mode, the workspace includes:

## A. Pages Panel
- Add/edit/delete pages
- Page settings (SEO, slug, visibility)
- Page templates

## B. Theme & Global Styles
- Colors
- Typography
- Spacing
- Buttons
- Forms
- Global layout

## C. Preview
- Desktop
- Tablet
- Mobile

## D. Publish Pipeline
- Draft → Preview → Publish
- Version history
- Rollback

---

# DOMAIN WORKSPACE — VISUAL SITEMAP

```
DOMAIN WORKSPACE
│
├── Mode Switcher
│     ├── Visual Builder
│     ├── Source Editor
│     └── Headless Connector
│
├── Pages
│     ├── Page List
│     ├── Page Settings
│     └── Add Page
│
├── Block Library
│     ├── Monetization Blocks
│     ├── Content Blocks
│     ├── Commerce Blocks
│     ├── Community Blocks
│     └── Utility Blocks
│
├── Theme & Global Styles
│     ├── Colors
│     ├── Typography
│     ├── Layout
│     └── Global Components
│
├── Module Manager
│     ├── Installed Modules
│     └── Module Marketplace
│
├── Preview
│     ├── Desktop
│     ├── Tablet
│     └── Mobile
│
└── Publish
      ├── Draft
      ├── Preview
      └── Publish
```

