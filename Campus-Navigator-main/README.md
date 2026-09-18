# Campus Navigator 🗺️ ✨

Welcome to **Campus Navigator**—a next-generation, premium 3D spatial interface for university campuses. Built with React, Three.js, and Framer Motion, this application redefines the digital campus experience with stunning glassmorphism, real-time 3D models, and a highly responsive design.

## 🚀 Features

- **Interactive 3D WebGL Campus Map:** Orbit, pan, and zoom around a fully rendered 3D campus model. Click on buildings to instantly check room availability.
- **Premium Glassmorphism UI:** Next-level aesthetic featuring heavy background blurs, frosted glass cards, and immersive 3D tilt hover physics.
- **Physics-Based Page Transitions:** Fluid animations across the entire application using Framer Motion springs.
- **Omni-Search:** A powerful `Ctrl+K` global search bar to instantly find rooms, events, faculty members, and departments.
- **Smart Room Management:** Check live availability, equipment health, and report maintenance issues instantly.
- **Admin Dashboard:** Role-based access control allowing Administrators to update room statuses, schedule events, and manage equipment.
- **Faculty & Event Directories:** Find professors, office hours, and track campus events in real-time.
- **Dark Mode Support:** A beautifully optimized true dark mode that respects system preferences and glows in the dark.

## 🛠️ Tech Stack

- **Frontend:** React (Vite), Tailwind CSS, Framer Motion, Lucide React
- **3D Rendering:** Three.js, React Three Fiber (`@react-three/fiber`), React Three Drei (`@react-three/drei`)
- **Backend/State:** Node.js / Express (Mock JSON DB)

## 📦 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/campus-navigator.git
   cd campus-navigator
   ```

2. **Install frontend dependencies:**
   ```bash
   cd frontend
   npm install
   ```

3. **Install backend dependencies:**
   ```bash
   cd ../backend
   npm install
   ```

### Running the Application

1. **Start the backend server:**
   ```bash
   cd backend
   node server.js
   ```

2. **Start the frontend development server:**
   ```bash
   cd frontend
   npm run dev
   ```

Navigate to `http://localhost:5173` in your browser to experience the 3D Campus Navigator.

## 🔐 Admin Credentials

If you need to test the administrative functions (like updating room statuses or scheduling events), use the following credentials on the login screen:

- **Username:** `admin`
- **Password:** `1234`

## 📄 Legal

Please refer to the in-app **Privacy Policy** and **Terms & Conditions** for guidelines on usage and data collection.

---
*Built with ❤️ for a smarter campus experience.*
