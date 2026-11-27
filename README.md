# 🚀 GitHub Profile Wrapped & Analytics

An interactive, high-performance web application that transforms public GitHub user data into an engaging "Wrapped" story presentation and comprehensive analytics dashboard.

🌐 **Live Demo:** [github-profile-wrapped.vercel.app](https://github-profile-wrapped.vercel.app)

---

## ✨ Features

- **🎁 Interactive Wrapped Story:** Slide-based experience revealing total stargazers, fork counts, repository stats, and developer personas.
- **📊 Detailed Analytics Dashboard:** Instant overview of top repositories, tech stack distribution, primary language breakdown, and profile metrics.
- **🏷️ Persona Classifier:** Automated developer archetype assignment (e.g., *Full-Stack Wizard*, *Open Source Icon*, *Systems Architect*).
- **🎨 Dark GitHub Aesthetic:** Built with a GitHub-inspired dark color palette `#0d1117` and vibrant neon purple glowing accents.
- **⌨️ Keyboard Navigation & Confetti:** Smooth left/right arrow key slide controls and celebration animations powered by `canvas-confetti`.

---

## 🛠️ Tech Stack

- **Framework:** [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool:** [Vite](https://vite.dev/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **API Integration:** [Octokit](https://github.com/octokit/rest.js) (GitHub REST API)
- **Icons & Effects:** [Lucide React](https://lucide.dev/), `canvas-confetti`
- **Deployment:** [Vercel](https://vercel.com/)

---

## 🏗️ Architecture & Project Structure

Organized using **Atomic Design** & **Domain-Driven Architecture**:

```text
src/
├── components/
│   ├── ui/          # Atomic reusable primitives (Button, Card, Input, Spinner)
│   └── common/      # App-wide layout organisms (Header, Footer)
├── features/
│   ├── profile/     # Profile domain logic, services, types & UI
│   └── wrapped/     # Story presentation domain logic, slides & hooks
└── lib/             # Global utilities
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js `^20.19.0` or `>=22.12.0` (required by the Vite 8 toolchain)
- npm `^9.0.0` or higher

### Local Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/mmy-lana/github-profile-wrapped.git
   cd github-profile-wrapped
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Build for production:**
   ```bash
   npm run build
   ```

---

## 🔒 Privacy & Data Handling

This app is fully client-side. The username you enter is sent **directly from your browser** to the public [GitHub REST API](https://docs.github.com/en/rest), and profile avatars are loaded from `githubusercontent.com`. There is no backend, no analytics, and no data collection, storage, or tracking by this app — nothing you type ever passes through a server we operate.

---

## 📄 License

Distributed under the MIT License.
