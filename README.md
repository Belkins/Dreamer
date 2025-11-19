# ONEIRIC // AI DREAM JOURNAL

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Status](https://img.shields.io/badge/status-stable-green.svg)
![AI](https://img.shields.io/badge/AI-Gemini%202.5%20Flash-8E24AA.svg)

> **"Capture Your Subconscious. Decode the Void."**

**Oneiric** is a next-generation, multimodal dream journal that bridges the gap between your waking mind and the subconscious. Powered by Google's **Gemini 2.5 Flash** and **Imagen 4.0**, it listens to your dream reports, performs deep Jungian psychological analysis, and generates surrealist visualizations of your dreamscapes in real-time.

---

## 🔮 Core Features

### 🎙️ Voice-to-Insight Engine
Forget typing while groggy. Oneiric uses the **Web Audio API** to capture your voice immediately upon waking. It sends raw audio to **Gemini 2.5 Flash**, which simultaneously transcribes the speech and analyzes the prosody and emotional tone of your voice.

### 🧠 Deep Jungian Analysis
The system doesn't just summarize; it interprets.
- **Archetype Detection**: Identifies Jungian concepts (Shadow, Anima/Animus, The Self).
- **Emotional Theming**: Extracts the core feeling of the dream.
- **Personal Significance**: A dedicated "Oracle" module explains specifically *why* you had this dream and what it means for your current waking life.

### 🎨 Generative Dreamscapes
Using **Imagen 4.0**, Oneiric paints a high-fidelity, abstract representation of your dream.
- **Style**: Abstract Surrealism (Influences: Zdzisław Beksiński, Salvador Dalí).
- **Context**: The image is generated based on the *emotional texture* of the dream, not just the literal description.

### 👁️ The Dream Oracle (Chat)
Commune with a specialized **Gemini 3 Pro** agent trained as a mystical guide.
- Ask specific questions about symbols.
- The Oracle guides you toward psychological integration (Individuation).

### 💾 Neural Archiving
- **PDF Export**: Print-ready, beautiful journal entries for physical archiving.
- **Local Persistence**: Dreams are stored locally in your browser.
- **Web Share**: Native sharing integration for mobile devices.

---

## ⚡ Tech Stack

| Layer | Technology | Description |
|-------|------------|-------------|
| **Frontend** | React 19 | Core UI Library |
| **Styling** | Tailwind CSS | "Void" & "Nebula" custom theme |
| **Language** | TypeScript | Strict typing for reliability |
| **AI Model** | Gemini 2.5 Flash | Audio-to-Text & Analysis |
| **AI Model** | Gemini 3 Pro | Complex Reasoning (Chat) |
| **AI Vision** | Imagen 4.0 | Text-to-Image Generation |
| **SDK** | @google/genai | Official Google GenAI SDK |

---

## 🚀 Quick Start

### Prerequisites

You need a Google AI Studio API Key with access to the latest Gemini models.

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/oneiric.git
    cd oneiric
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Configure Environment**
    Oneiric requires the `API_KEY` to be available in the process environment.
    *Note: Ensure your bundler allows accessing `process.env.API_KEY`.*

4.  **Run Development Server**
    ```bash
    npm start
    ```

---

## 🌌 Design System

Oneiric is built with a **"Terminal/Void"** aesthetic designed for low-light environments (i.e., waking up at 3 AM).

*   **Palette**: `Night (#050505)`, `Void (#0a0a0f)`, `Nebula (#7c3aed)`, `Dream (#f472b6)`.
*   **Typography**: `JetBrains Mono` for data/systems, `Inter` for UI, `Georgia` for printed logs.
*   **UX**: Minimal interaction cost. One tap to record.

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

---

<p align="center">
  <span style="color: #666; font-family: monospace;">SECURE_CONNECTION // ENCRYPTED_DREAMS // © 2025 ONEIRIC</span>
</p>
