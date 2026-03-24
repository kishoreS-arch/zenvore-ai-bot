# Zenvora AI – Full-Stack Deployment Guide (Node.js)

This app uses a **React (Vite)** frontend and a **FastAPI** backend. **Node.js** and **Python** are required.

---

## 1️⃣  Project Requirements

- **Node.js**: v18+ (Required for frontend)
- **Python**: v3.10+ (Required for backend)

---

## 2️⃣  Firebase Setup

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Auth** (Email/Password & Google) and **Firestore**.
3. Generate a **Web App Config** and paste it into `frontend/.env`.
4. Generate a **Service Account Key** (JSON) and save it to `backend/firebase_credentials.json`.

---

## 3️⃣  Backend Setup (Python)

```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt

# Create .env from .env.example and fill in GROQ_API_KEY
python main.py
```

---

## 4️⃣  Frontend Setup (Node.js)

```powershell
cd frontend
npm install
npm run dev
```
*Frontend runs at `http://localhost:5173`*

---

## 5️⃣  Mobile Build (APK)

```powershell
npm install -g @capacitor/cli
npx cap init
npx cap add android
npm run build
npx cap sync
npx cap open android
```
*(Requires Android Studio)*
