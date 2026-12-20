<div align="center">

<img src="./public/readme-banner.svg" alt="StudyBrain AI Animated Banner" width="100%" />

<br />

<p>
  <img src="https://img.shields.io/badge/Vite-8.0-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Express-5.2-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/Node.js-ESM-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/AI-OpenRouter-4F6BED?style=for-the-badge&logo=openai&logoColor=white" alt="OpenRouter" />
  <img src="https://img.shields.io/badge/License-MIT-22C55E?style=for-the-badge" alt="MIT License" />
</p>

<p>
  <strong>Turn any PDF into structured summaries, 3D flashcards, adaptive quizzes, visual mindmaps, and study roadmaps in seconds.</strong>
</p>

<p>
  <a href="#-live-pipeline">Live Pipeline</a> &bull;
  <a href="#-features">Features</a> &bull;
  <a href="#-tech-stack">Tech Stack</a> &bull;
  <a href="#-quick-start">Quick Start</a> &bull;
  <a href="#-project-structure">Structure</a> &bull;
  <a href="#-scripts">Scripts</a>
</p>

</div>

---

## ⚡ Live Pipeline

StudyBrain AI takes dense lecture slides, textbook chapters, or study guides and transforms them into an interactive study workspace:

<div align="center">
  <img src="./public/readme-pipeline.svg" alt="StudyBrain AI 3-Step Animated Pipeline" width="100%" />
</div>

```mermaid
flowchart LR
  A["📄 PDF Upload<br/>(Frontend)"] -->|POST /api/upload| B["⚙️ Express + Multer<br/>(Backend)"]
  B -->|pdf-parse| C["🧠 OpenRouter AI<br/>(Key Concepts)"]
  C -->|Study Set| D["📚 Interactive Workspace<br/>Summary • Cards • Quiz • Mindmap"]
```

---

## ✨ Features

| Tool | What It Does |
| :--- | :--- |
| **📝 Smart Summaries** | Extracts key concepts and structures lengthy PDFs into clean, scannable notes. |
| **🃏 3D Flashcards** | Auto-generates interactive flip cards (Q&A and fill-in-the-blank) for active recall. |
| **✅ Dynamic Quizzes** | Builds multiple-choice questions at configurable difficulty (`Easy` / `Medium` / `Hard`). |
| **🗺️ Visual Mindmaps** | Connects core concepts into an easy-to-follow topic tree. |
| **💬 AI Chat Assistant** | Ask questions directly against your uploaded notes for instant clarification. |
| **📊 Learning Analytics** | Tracks mastery across topics, highlights weak spots, and monitors daily study streaks. |
| **📅 Study Roadmap** | Organizes a day-by-day review schedule leading up to exam day. |

---

## 🛠️ Tech Stack

- **Frontend**: Semantic HTML5, Modern CSS3 (custom properties, CSS Grid/Flexbox, keyframe animations), Vanilla ES Modules (`main.js`)
- **Build & Dev Server**: [Vite](https://vitejs.dev/) (`vite@^8.0.9`)
- **Backend**: [Node.js](https://nodejs.org/) + [Express](https://expressjs.com/) (`express@^5.2.1`)
- **File Handling & Parsing**: `multer` + `pdf-parse`
- **AI Integration**: [OpenRouter API](https://openrouter.ai/) (plus `@google/genai` dependency support)
- **Typography & Icons**: `Inter`, `Outfit`, Phosphor Icons, Lucide Icons

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** `v18+` recommended (with `npm`)
- An **OpenRouter API Key** from [openrouter.ai](https://openrouter.ai/)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env` file in the project root:

```env
OPENROUTER_API_KEY=your_openrouter_api_key_here
PORT=3000
```

### 3. Run Locally

Start the Vite frontend dev server:

```bash
npm run dev
```

And in a separate terminal, start the Express backend server:

```bash
npm start
```

> By default, the Express API runs on `http://localhost:3000` and Vite serves the frontend on `http://localhost:5173`.

---

## 📂 Project Structure

```text
.
├── index.html                 # Demo-first landing page & workspace shell
├── main.js                    # Landing interactivity + workspace logic
├── style.css                  # Design tokens, landing & app styles
├── server.js                  # Express API, Multer upload, pdf-parse & OpenRouter
├── vite.config.js             # Vite configuration
├── package.json               # Dependencies & npm scripts
└── public/
    ├── readme-banner.svg      # Animated README hero banner
    └── readme-pipeline.svg    # Animated 3-step pipeline diagram
```

---

## 📜 Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite development server |
| `npm start` | Starts the Express backend (`node server.js`) |
| `npm run build` | Builds the production client bundle into `dist/` |
| `npm run preview` | Previews the production `dist/` build locally |

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to open an issue or submit a Pull Request.

## 📄 License

Available under the [MIT License](LICENSE).
