# RootBridge

**An interactive family tree and genealogy workspace** built with Next.js, React Flow, Dagre, and Firebase. Map multi-generational relationships on a visual canvas, automatically organize layouts, and sync or export your family archives as portable JSON.

**Live App:** [rootbridge-tree.vercel.app](https://rootbridge-tree.vercel.app) · [Cloud Run Mirror](https://rootbridge-593919862741.us-west1.run.app/)

<p align="left">
  <a href="https://rootbridge-tree.vercel.app"><img src="https://img.shields.io/badge/Live_Demo-rootbridge--tree.vercel.app-000000?logo=vercel&logoColor=white" alt="Live Demo on Vercel" /></a>
  <img src="https://img.shields.io/badge/Next.js-15-black?logo=next.js" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/React_Flow-12-FF0072" alt="React Flow" />
  <img src="https://img.shields.io/badge/Firebase-Auth_%26_Firestore-FFCA28?logo=firebase&logoColor=black" alt="Firebase" />
  <img src="https://img.shields.io/badge/License-MIT-green" alt="MIT License" />
</p>

![RootBridge interactive family tree workspace in dark mode](docs/screenshots/workspace-dark.png)

## Screenshots

| Light Mode Workspace | Landing Page |
| :---: | :---: |
| ![RootBridge workspace in light mode](docs/screenshots/workspace-light.png) | ![RootBridge landing page](docs/screenshots/landing.png) |

## Features

- **Interactive Visual Canvas** — Pan, zoom, drag, and connect family members on an infinite React Flow canvas with smooth parent-child connectors and animated dashed spouse edges.
- **One-Click Relative Creation** — Hover or select any person card to quickly add a **Parent**, **Spouse**, or **Child**, with automatic cross-linking between co-parents and spouses.
- **Intelligent Auto-Layout** — Reorganize complex trees in one click using a Dagre hierarchical layout engine with spouse post-processing.
- **Rich Member Profiles** — Edit names, aliases (AKA), gender tags, living/deceased status, birth and death dates (with automatic age calculation), profile photo URLs, contact details, and biographies in the details sidebar.
- **Multi-Workspace Dashboard** — Create, rename, describe, and manage multiple family trees per account with real-time Firestore cloud sync.
- **Undo History & Auto-Save** — Up to 30 steps of undo history (`⌘/Ctrl + Z`), canvas movement lock, and automatic cloud saving after 5 seconds of inactivity (plus instant manual save with `⌘/Ctrl + S`).
- **Portable JSON Import & Export** — Download any family tree as a JSON archive or upload an existing JSON file to create a new workspace.
- **Light & Dark Themes** — System-aware light and dark modes powered by `next-themes`, toggleable from the landing page, dashboard, and workspace header.
- **Private by Default** — Google Sign-In via Firebase Authentication and Firestore Security Rules ensuring each user can only access their own workspaces.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | [Next.js 15](https://nextjs.org/) (App Router), [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/) |
| Graph & Layout | [@xyflow/react](https://reactflow.dev/) (React Flow), [Dagre](https://github.com/dagrejs/dagre) |
| Styling & UI | [Tailwind CSS v4](https://tailwindcss.com/), [Lucide Icons](https://lucide.dev/), [Radix UI Tooltip](https://www.radix-ui.com/), [next-themes](https://github.com/pacocoursey/next-themes) |
| Auth & Database | [Firebase Authentication](https://firebase.google.com/docs/auth) (Google Provider), [Cloud Firestore](https://firebase.google.com/docs/firestore) |

## Getting Started

### Prerequisites

- **Node.js** 20+ and **npm**
- A **Firebase** project with **Google Sign-In** enabled (Authentication) and **Cloud Firestore** created

### 1. Clone and install dependencies

```bash
git clone https://github.com/hardikchopra242/root-bridge.git
cd root-bridge
npm install
```

### 2. Configure Firebase

Copy the example Firebase config and fill in your own Firebase web app credentials:

```bash
cp firebase-applet-config.example.json firebase-applet-config.json
```

Update `firebase-applet-config.json` with values from **Firebase Console → Project Settings → Your apps**:

```json
{
  "projectId": "YOUR_FIREBASE_PROJECT_ID",
  "appId": "YOUR_FIREBASE_APP_ID",
  "apiKey": "YOUR_FIREBASE_API_KEY",
  "authDomain": "YOUR_FIREBASE_PROJECT_ID.firebaseapp.com",
  "firestoreDatabaseId": "(default)",
  "storageBucket": "YOUR_FIREBASE_PROJECT_ID.firebasestorage.app",
  "messagingSenderId": "YOUR_MESSAGING_SENDER_ID",
  "measurementId": ""
}
```

Deploy the included Firestore security rules (`firestore.rules`) to your Firebase project so workspace data is scoped strictly to its authenticated owner:

```bash
npx firebase-tools deploy --only firestore:rules
```

> Make sure `localhost` (and your production domain) are added under **Firebase Console → Authentication → Settings → Authorized domains**.

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Keyboard Shortcuts

| Action | macOS | Windows / Linux |
| --- | --- | --- |
| Undo | `⌘ + Z` | `Ctrl + Z` |
| Save changes | `⌘ + S` | `Ctrl + S` |
| Zoom in | `⌘ + +` | `Ctrl + +` |
| Zoom out | `⌘ + -` | `Ctrl + -` |
| Fit tree to view | `F` | `F` |

## Project Structure

```text
root-bridge/
├── app/
│   ├── layout.tsx              # Root layout, ThemeProvider, ErrorBoundary, AuthGuard
│   ├── page.tsx                # Authenticated dashboard (create, import, export, manage trees)
│   └── workspace/[id]/page.tsx # Interactive tree workspace route with Firestore sync
├── components/
│   ├── AuthGuard.tsx           # Google sign-in gate and marketing landing page
│   ├── CustomNode.tsx          # Person card node with age calculation & quick-add controls
│   ├── TreeWorkspace.tsx       # React Flow canvas, Dagre auto-layout, toolbar & edit sidebar
│   ├── Dialogs.tsx             # Create/edit workspace, confirm, alert, feedback & help modals
│   ├── ErrorBoundary.tsx       # Graceful error fallback UI
│   ├── FirebaseSetupWarning.tsx# Setup warning banner for placeholder Firebase configs
│   ├── ThemeToggle.tsx         # Light/dark theme switcher
│   └── Tooltip.tsx             # Radix tooltip wrapper
├── lib/
│   ├── firebase.ts             # Firebase app, Auth, Firestore & Storage initialization
│   ├── types.ts                # Workspace and Person TypeScript interfaces
│   └── utils.ts                # Tailwind class merge helper
├── firestore.rules             # Owner-scoped Firestore security rules
└── docs/screenshots/           # Application screenshots
```

## Scripts

```bash
npm run dev    # Start local Next.js dev server
npm run build  # Build production bundle
npm run start  # Start production server
npm run lint   # Run ESLint
```

## License

This project is licensed under the [MIT License](LICENSE).
