# Internshala Clone - VSCode Local Execution Guide

Welcome to the local development environment for the **Internshala Clone**. This project is fully configured and ready to run locally in **Visual Studio Code (VSCode)**. 

The workspace is structured into a modern full-stack architecture consisting of:
1. **Frontend & Serverless Core**: A highly optimized **Next.js 15+ (App Router)** client application that runs the interactive platform, including state persistence, premium membership subscription panels, resume builders, and localization support.
2. **Backend API Service**: A lightweight, scalable **Express & MongoDB** REST API backend under the `/backend` directory, providing real database models, mail transport, security layers, and social network state schemas.

---

## 🚀 Quick Start Guide

Follow these steps to get the application up and running on your local machine.

### Prerequisites
Make sure you have the following installed on your system:
- **Node.js** (v18.x or v20.x recommended)
- **NPM** (packaged with Node.js) or **PNPM** / **Yarn**
- **MongoDB** (optional, required if you want to run the separate Node/Express backend database services)

---

## 💻 Running the Next.js Frontend

The main platform runs on Next.js, hosting all interactive layouts, visual components, local storage persistence, and integrated client-side simulation modules.

1. **Open the Project in VSCode**:
   ```bash
   code .
   ```

2. **Install Dependencies**:
   Open a terminal in the root folder of the project in VSCode and run:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a local `.env` file in the root folder. You can use the `.env.example` as a template:
   ```bash
   cp .env.example .env
   ```
   Add any keys if desired, or leave them as default since the simulation panels will gracefully fallback to mockup credentials for testing.

4. **Start the Next.js Development Server**:
   ```bash
   npm run dev
   ```
   The application will be accessible at **[http://localhost:3000](http://localhost:3000)**.

---

## 🗄️ Running the Node/Express Backend (Optional)

The backend provides real schemas for social posting limits, OTP expiration engines, and secure password helpers.

1. **Navigate to the Backend Directory**:
   ```bash
   cd backend
   ```

2. **Install Backend Dependencies**:
   ```bash
   npm install
   ```

3. **Setup Database**:
   Ensure you have a local MongoDB instance running, or use a hosted MongoDB Atlas URI. Configure this in `backend/.env` (using `backend/.env.example` as a template):
   ```env
   PORT=5000
   DATABASE_URL=mongodb://localhost:27017/internshala-clone
   ```

4. **Start the Express API Server**:
   ```bash
   # Run in development mode with automatic reload (nodemon)
   npm run dev
   ```
   The backend API endpoints will be live at **[http://localhost:5000](http://localhost:5000)**.

---

## 🛠️ VSCode Configuration Tips

### Recommended Extensions
To get the most out of your coding experience in VSCode, we recommend installing:
- **ESLint** (by Microsoft) – For real-time syntax checking.
- **Tailwind CSS IntelliSense** (by Tailwind Labs) – For styling auto-completion.
- **Prettier** (by Prettier) – For code formatting.

### VSCode Launch Tasks (Optional)
To run both the Next.js frontend and Express backend concurrently with a single click inside VSCode, you can create a `.vscode/launch.json` file:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js Frontend",
      "type": "node-terminal",
      "request": "launch",
      "command": "npm run dev",
      "cwd": "${workspaceFolder}"
    },
    {
      "name": "Express Backend",
      "type": "node-terminal",
      "request": "launch",
      "command": "npm run dev",
      "cwd": "${workspaceFolder}/backend"
    }
  ]
}
```

Now, simply open the **Run & Debug** panel (`Ctrl+Shift+D` or `Cmd+Shift+D`) and start both services instantly!

---

## 💎 Feature Sets Ready for Local Browsing

- **Public Social Space**: Social posting logic with automatic verification constraints based on active connections.
- **Premium Subscription Matrix**: Razorpay-simulated billing gateways with dynamic monthly application tier limits.
- **Dynamic PDF Resume Builder**: Generates production-ready PDF layout attachments from the client editor canvas using serverless PDF engines.
- **Security & Activity Tracking**: Built-in login history, location device parses, and dual-factor credential resets.
- **Internationalization (i18n)**: High-contrast toggles for English and French translations.
