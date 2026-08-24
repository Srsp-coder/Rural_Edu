# Rural-Edu (VidyaSetu)

> **Industrial Training Assignment Submission**
> - **Submitted by:** Sai Pranav S R
> - **Branch/Section:** IoT - B
> - **Register No:** 23011102086

---

## 📌 Project Overview
**Rural-Edu** (VidyaSetu) is an offline-first mobile and web educational platform designed to empower students in rural and low-connectivity environments with interactive lessons, quizzes, progress tracking, and an AI tutor.

---

## ✨ Features
- **Offline-First Architecture**: Uses local storage and sync engines to function smoothly without active internet connectivity.
- **AI Tutor**: Integrated assistant for instant query resolution and adaptive guidance.
- **Subjects & Micro-Lessons**: Organized subject modules with bite-sized learning materials.
- **Interactive Quizzes**: Self-assessment quizzes with score calculation and feedback.
- **Progress Tracking & Analytics**: Visual progress indicators and performance metrics.
- **Cross-Platform**: Mobile-first design supporting Web and Android via Capacitor.

---

## 🛠️ Tech Stack
- **Frontend**: React 18, Vite, Vanilla CSS, Lucide React Icons
- **Mobile Integration**: Ionic Capacitor (Android support), `@capacitor-community/sqlite`
- **AI / On-Device ML**: `@huggingface/transformers`, `onnxruntime-web`
- **Backend (Cloud Sync)**: Python, Flask, Flask-CORS, Flask-SQLAlchemy, SQLite / PostgreSQL

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v18 or higher) & npm
- Python 3.9+ (for backend API)

---

### 1. Frontend Setup
```bash
# Install dependencies
npm install

# Start the Vite development server
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

### 2. Backend Setup (Optional - Cloud Sync API)
```bash
# Change directory to backend
cd backend

# Install Python requirements
pip install -r requirements.txt

# Run the Flask server
python app.py
```
The Flask backend server will run on `http://localhost:5000`.

---

### 3. Android Mobile Build (Capacitor)
```bash
# Build web assets & sync with Capacitor
npm run cap:sync

# Open project in Android Studio
npm run cap:open
```

---

## 📜 License
Submitted for academic and industrial training assessment.
