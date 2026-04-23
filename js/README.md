# OptiCare HMS — Optical Hospital Management System

A premium, browser-based hospital management system built for **optical companies** to track client data, eye examinations, prescriptions, appointments, frame inventory, orders, and payments.

![Dark themed glassmorphism UI](https://img.shields.io/badge/Theme-Dark%20Glassmorphism-0a0e1a?style=flat-square) ![No Backend](https://img.shields.io/badge/Backend-None%20(localStorage)-00d4aa?style=flat-square) ![Vanilla JS](https://img.shields.io/badge/Built%20With-Vanilla%20JS-f7df1e?style=flat-square)

## ✨ Features

### Core Modules
- **📊 Dashboard** — Stats overview, Chart.js charts (monthly visits, revenue), today's appointments, activity feed
- **👥 Clients** — Full registry with search, detailed profiles, visit history tabs
- **👁️ Eye Examinations** — OD/OS records (Sphere, Cylinder, Axis, Visual Acuity, PD, Near Add)
- **📅 Appointments** — Scheduling with status tracking (Scheduled, Completed, Cancelled, No-show)
- **📦 Orders** — Order pipeline with frame/lens/coating details and status workflow
- **🕶️ Frame Inventory** — Stock tracking with low-stock alerts, SKU management, +/- stock adjustment
- **💳 Payments** — Payment recording, receipt generation, partial payments, multiple payment methods
- **⚙️ Settings** — Company profile, JSON data export/import backup, sample data loader

### Design
- Dark mode with glassmorphism cards
- Teal/cyan gradient accents
- Smooth animations and transitions
- Fully responsive (mobile sidebar toggle)
- Inter font (Google Fonts)

## 🚀 Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/optical-hms.git
   ```

2. Open `index.html` in your browser — **no build step, no server required**.

3. Go to **Settings → Load Samples** to populate demo data.

## 📁 Project Structure

```
optical-hms/
├── index.html              # Main SPA shell
├── css/
│   └── styles.css          # Complete design system
├── js/
│   ├── app.js              # SPA router & navigation
│   ├── db.js               # localStorage database layer
│   ├── dashboard.js        # Dashboard with charts
│   ├── clients.js          # Client management
│   ├── examinations.js     # Eye exam records
│   ├── appointments.js     # Appointment scheduling
│   ├── orders.js           # Order tracking
│   ├── frames.js           # Frame inventory
│   ├── payments.js         # Payment tracking
│   └── settings.js         # Settings & data management
└── README.md
```

## 🛠️ Tech Stack

- **HTML5** + **Vanilla CSS** + **Vanilla JavaScript**
- **Chart.js 4** (CDN) for dashboard charts
- **localStorage** for data persistence
- **Google Fonts** (Inter)

## 💾 Data Management

- All data is stored in the browser's `localStorage`
- **Export**: Settings → Export JSON (creates a backup file)
- **Import**: Settings → Import JSON (restores from backup)
- **Clear**: Settings → Clear Everything (resets all data)

## 📄 License

MIT License — free to use, modify, and distribute.
