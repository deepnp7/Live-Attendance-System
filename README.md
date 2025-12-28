# Live Attendance System

A real-time attendance management system built with the MERN stack (MongoDB, Express, React, Node.js) and WebSockets. This application allows teachers to create classes and conduct live attendance sessions where students can mark their presence instantly using their own devices.

## 🚀 Features

-   **Real-Time Attendance**: Live updates using WebSockets. Students see their status change instantly as the teacher marks them or they join.
-   **Role-Based Dashboards**: Separated views and functionalities for Teachers and Students.
    -   **Teacher**: Create classes, add students, start live sessions, mark attendance (manual override), view live summary (Present/Absent counts).
    -   **Student**: View live session status, receive real-time "Present" notifications.
-   **Dark Mode**: Fully integrated dark/light mode toggle for better accessibility and user preference.
-   **Persistent History**: Attendance data is saved to MongoDB.
-   **Secure Authentication**: JWT-based authentication with password hashing.

## 🛠️ Tech Stack

-   **Frontend**: React (Vite), TypeScript, Tailwind CSS, Framer Motion, Zustand (State Management), React Router.
-   **Backend**: Node.js, Express.js, WebSocket (`ws`), MongoDB (Mongoose).
-   **Authentication**: JWT (JSON Web Tokens), Bcrypt.

## 📋 Prerequisites

Before running the application, ensure you have the following installed:

1.  **Node.js** (v14+ recommended)
2.  **npm** (Node Package Manager)
3.  **MongoDB**: You need a running MongoDB instance (Local or Atlas).

## ⚙️ Installation & Setup

The project is divided into two parts: the **Backend** (root directory) and the **Frontend** (`frontend` directory). You need to set up and run both.

### 1. Backend Setup

1.  Open a terminal in the project root directory.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  **Environment Configuration**:
    Create a `.env` file in the root directory and add the following:
    ```env
    PORT=3000
    MONGODB_URI=mongodb://localhost:27017/attendance_db  # Or your MongoDB Atlas URI
    JWT_SECRET=your_super_secret_jwt_key
    ```
4.  Start the backend server:
    ```bash
    npm start
    ```
    *You should see "Server running on port 3000" and "MongoDB Connected".*

### 2. Frontend Setup

1.  Open a **new** terminal window.
2.  Navigate to the frontend directory:
    ```bash
    cd frontend
    ```
3.  Install dependencies:
    ```bash
    npm install
    ```
4.  Start the frontend development server:
    ```bash
    npm run dev
    ```
    *You should see the application running at `http://localhost:5173`.*

## 📖 Usage Guide

### Getting Started
1.  Open your browser and navigate to `http://localhost:5173`.
2.  **Sign Up** a generic account to start.

### Teacher Workflow
1.  **Register/Login** as a **Teacher**.
2.  **Create a Class**: Click the "+" button or "Create Class" and give it a name (e.g., "History 101").
3.  **Add Students**: Open the class details. You can add students by selecting them from the list of registered users.
4.  **Start Live Session**:
    -   Click "Go to Live Session".
    -   Click **"START LIVE SESSION"**.
    -   You will see a dashboard with live counters.
    -   You can manually mark students present/absent if needed.
    -   Click "Done" to end the session and save attendance to the database.

### Student Workflow
1.  **Register/Login** as a **Student**. (Use an Incognito window to test simultaneously with a Teacher account).
2.  **Dashboard**: You will see a "Live Attendance Status" card.
3.  **Join Session**: When a teacher starts a session for a class you are enrolled in, your status will update in real-time (e.g., "Present" or "Pending").

## 🎨 Dark Mode
Toggle between Light and Dark themes using the **Sun/Moon icon** in the user sidebar (bottom left). The preference is saved locally.

## 🔧 Troubleshooting

-   **Login Redirects to wrong dashboard**: Ensure you selected the correct role during Signup.
-   **"Vite Error" / White Screen**: Ensure the frontend server is running and you have installed all dependencies via `npm install`.
-   **Connection Error**: Ensure the Backend server (`npm start`) is running on port 3000.
