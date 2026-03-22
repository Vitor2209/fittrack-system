# 🏋️ FitTrack System

A complete Gym Management System built with Node.js, designed to manage members, workouts, check-ins, and subscription plans.

This project simulates a real-world gym system, focusing on scalability, clean architecture, and business logic.

---

## 🚀 Features

* 🔐 JWT Authentication (Login & Register)
* 👤 Member management system
* 📋 Workout creation and tracking
* 💪 Exercise management
* 📅 Daily check-in system
* 💳 Membership plans (monthly/yearly)
* 📊 Dashboard with analytics
* 🧪 Basic testing support
* 📚 Swagger API documentation

---

## 🛠️ Tech Stack

* Node.js
* Express
* TypeScript
* PostgreSQL / SQLite
* Prisma ORM
* JWT & bcrypt
* Swagger
* Jest

---

## 📂 Project Structure

```
src/
 ├── controllers
 ├── services
 ├── routes
 ├── middlewares
 ├── prisma
 ├── utils
 ├── config
 ├── app.ts
 └── server.ts
```

---

## ⚙️ Installation

```bash
git clone https://github.com/your-username/fittrack-system.git
cd fittrack-system
npm install
```

---

## ▶️ Running the Project

```bash
npm run dev
```

Server runs on:

```
http://localhost:3000
```

---

## 🔌 API Endpoints

### Auth

* POST /auth/register
* POST /auth/login

### Users

* GET /users/me

### Workouts

* POST /workouts
* GET /workouts
* DELETE /workouts/:id

### Exercises

* POST /exercises
* GET /exercises

### Check-ins

* POST /checkins
* GET /checkins

### Plans

* POST /plans
* GET /plans

### Stats

* GET /stats

---

## 🧠 Business Rules

* Users must be authenticated
* Passwords are hashed with bcrypt
* Only one check-in per day per user
* Users can only access their own data
* Plans expire automatically

---

## 🌐 Deployment

The project can be deployed using:

* Render
* Railway
* VPS

---

## 📸 Preview

(Add screenshots here)

---

## 📄 License

MIT License

---

## 👨‍💻 Author

Vitor Dutra Melo
Backend Developer | Node.js | REST APIs
London, UK

