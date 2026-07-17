# FIFA World Cup 2026 - Smart Stadium & Tournament Operations Center (SSTOC)

SSTOC is a zero-cost, lightweight, GenAI-enabled web application built to enhance stadium operations and the overall tournament experience for fans, volunteers, organizers, and command staff during the FIFA World Cup 2026.

The application serves two primary portals in a single responsive web interface:
1. **Fan Assistance Portal**: Features a multilingual GenAI assistant, interactive SVG gate finder, accessibility controls (high contrast, font scaling), transit updates, and venue match schedules.
2. **Operations Command Dashboard**: Simulates live gate congestion (queues and ingress rates), routes field incident logs dynamically using AI categorization, and provides command-level tactical action plans based on weather alerts and custom scenarios.

To guarantee **zero costs and minimal external library dependencies**, the application uses standard Node.js APIs and direct HTTPS calls to the Gemini 2.5 Flash free tier, with a fully simulated local semantic fallback mode if no API key is configured.

---

## 🛠️ Technology Stack

- **Frontend**: 
  - **HTML5**: Semantic tags, ARIA roles/labels for screen-reader accessibility.
  - **CSS3 (Vanilla)**: Design system based on CSS variables, glassmorphism cards, responsive flex/grid layouts, theme states (dark mode + high contrast accessibility mode), and custom animation keyframes.
  - **ES6 JavaScript**: Direct DOM interaction, interactive SVG map controllers, and asynchronous fetch APIs. Zero bundlers or compilers required.
- **Backend**:
  - **Node.js (>= 18.0.0)**: Modern ES modules (`"type": "module"`).
  - **Express**: Lightweight web routing framework.
  - **dotenv**: Secure environment configuration loader.
- **GenAI Engine**:
  - **Gemini 2.5 Flash API**: Interacted via standard Node `fetch` (JSON mode capability). Contains local keyword-based fallback mocks when offline or running without a key.
- **Testing**:
  - **Node.js Test Runner**: Built-in `node:test` and `node:assert` modules. Zero external assertion libraries needed.

---

## ⚡ Setup & Installation Instructions

Follow these step-by-step instructions to run the application locally.

### 1. Prerequisites
Ensure you have **Node.js (v18.0.0 or higher)** installed on your machine. Check your version with:
```bash
node -v
```

### 2. Download and Extract
Ensure all project files are located in a single folder. The folder structure should look like this:
```text
smart-stadium-tournment-operation/
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── src/
│   └── mockData.js
├── tests/
│   └── server.test.js
├── .env.example
├── package.json
├── README.md
└── server.js
```

### 3. Install Dependencies
Open your terminal in the project directory. Run the installation command:
- **On Linux/macOS or bash shells**:
  ```bash
  npm install
  ```
- **On Windows (PowerShell/CMD)**:
  If script execution is blocked on your system (blocking the standard `.ps1` wrapper), use CMD to install:
  ```cmd
  cmd /c npm install
  ```

### 4. Configure Environment Variables
1. Copy the `.env.example` file and rename it to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Open the `.env` file in your text editor.
3. Configure your **Gemini API Key**:
   - To use GenAI capabilities for free, go to [Google AI Studio](https://aistudio.google.com/) and create a free API Key.
   - Insert it into the file:
     ```env
     PORT=3000
     GEMINI_API_KEY=AIzaSy...your_actual_key_here
     ```
   - *Note: If you leave the key blank, the application will run in Fallback Mode, simulating the AI responses locally.*

### 5. Launch the Server
Start the Express server:
- **On Linux/macOS or bash shells**:
  ```bash
  npm start
  ```
- **On Windows (PowerShell/CMD)**:
  ```cmd
  cmd /c npm start
  ```

Once launched, open your web browser and navigate to:
👉 **[http://localhost:3000](http://localhost:3000)**

---

## 🧪 Running Automated Tests

A comprehensive integration test suite is included to check API routing, size boundaries, safety rules, and JSON response compliance. Run it using:
- **On Linux/macOS or bash shells**:
  ```bash
  npm test
  ```
- **On Windows (PowerShell/CMD)**:
  ```cmd
  cmd /c npm test
  ```

---

## 🔒 Security & Accessibility Priorities

### Security & Efficiency
1. **Input Truncation Guard**: The backend strictly rejects prompt lengths over 500 characters on `/api/chat` and `/api/dispatch` to prevent API abuse, high token bills, or denial of service.
2. **Key Protection**: The API keys are loaded safely on the server side via environment configurations, preventing leakage to clients.
3. **Structured System Instruction**: System roles and factual context are separated from user query tokens during prompt assembly to prevent direct instruction override injection.

### Accessibility (WCAG AA Compliance)
1. **High Contrast Mode**: A dedicated accessibility widget toggles high contrast style rules (`🌓`), overriding design gradients with stark high-visibility color choices.
2. **Text Scaling**: Quick button inputs (`A+` and `A-`) dynamically scale document typography to ensure readable viewing for visually impaired users.
3. **Keyboard Usability**: Every interactive element (navigation buttons, SVG map gates, quick tags, form selectors, chat history) is indexable via `tabindex` and fully interactable using `Enter` or `Space` key actions.
4. **Screen Reader Integration**: An ARIA-live announcer region updates dynamically when tab changes occur, when map items are activated, or when AI chat answers arrive.

---

## 🚀 Free Deployment Guide

This application is ready for immediate zero-cost production deployment on cloud hosts like **Render**, **Fly.io**, or **Vercel**.

### Deploying to Render (Free Web Service)
1. Push this folder to a GitHub repository.
2. Go to [Render](https://render.com/) and create a new **Web Service**.
3. Link your GitHub repository.
4. Configure the settings:
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
5. Go to the **Environment** tab in your Render service and add your environment variable:
   - Key: `GEMINI_API_KEY`
   - Value: `your_actual_gemini_api_key`
6. Click **Deploy Web Service**. Render will build and host your app for free.
