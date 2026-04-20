# 🚄 RailPass Connect

RailPass Connect is a modern, high-density railway ticket management platform designed for speed, efficiency, and a premium user experience. It features a robust Spring Boot backend and a cutting-edge Next.js frontend.

## 🏗️ Project Structure

The project is organized as a monorepo:

- **`/backend`**: Java Spring Boot 3.2.4 REST API.
- **`/frontend`**: Next.js 16 web application with Tailwind CSS and Radix UI.

---

## 🛠️ Backend Setup (Java)

The backend is built with Spring Boot, JPA/Hibernate, and PostgreSQL.

### Prerequisites
- **Java 17** or higher.
- **Maven** 3.8+.
- **PostgreSQL** instance (local or cloud).

### 1. Environment Configuration
Create a `.env` file in the `backend/` directory (refer to `.env.example` if available):
```env
SERVER_PORT=8080
DB_URL=jdbc:postgresql://your-db-host:port/dbname
DB_USERNAME=your_username
DB_PASSWORD=your_password
JWT_SECRET=your_32_character_secret_key
JWT_EXPIRATION=86400000
```

### 2. Build and Run
```bash
cd backend
mvn clean install
mvn spring-boot:run
```

---

## 💻 Frontend Setup (Next.js)

The frontend is a modern React application using Next.js.

### Prerequisites
- **Node.js** 20+.
- **npm** or **yarn**.

### 1. Environment Configuration
Create a `.env.local` file in the `frontend/` directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

### 2. Install Dependencies
```bash
cd frontend
npm install
```

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application.

---

## 🚀 Key Features

- **Search & Filter**: High-performance train search with date-wise seat management.
- **Booking Flow**: Seamless reservation process with passenger details and meal options.
- **Real-time UI**: Smooth transitions and micro-animations using Framer Motion.
- **PDF Tickets**: Generate and download e-tickets instantly.
- **Admin Dashboard**: Comprehensive train and coach management.
- **Security**: Robust authentication using JWT and Spring Security.

---

## 🗄️ Database
This project uses **PostgreSQL**. The schema is automatically managed by Hibernate (`ddl-auto: update`), but for the first run, ensure your database exists and is accessible.

## 🧪 Default Credentials
*Pre-loaded via `DataInitializer.java`:*
- **Admin**: `admin@railpass.com` / `AdminPass123!`
- **User**: `user@railpass.com` / `UserPass123!`
