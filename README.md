# Ghost Coach 🏏 — AI-Powered Cricket Coaching Assistant

![Ghost Coach Main Dashboard](./images/Ghost%20Coach_Dasboard.png)
Ghost Coach is a full-stack web application designed for cricket academies. It allows players to upload photos of their stance and receive instant, structured coaching feedback tailored to their specific position and experience level, powered by Google's Vision AI.

---

## ✨ Core Features

* **Customized AI Analysis:** Upload a stance photo and get immediate feedback tailored to your exact role (e.g., Advanced Batsman vs. Beginner Spin Bowler).
    ![Upload Analyzer Example](./images/Ghost%20Coach_UploadAnalyzer.png)
* **Structured Coaching Reports:** The AI generates a clean UI report featuring an Overall Score, Strengths, Areas to Improve, and one actionable Priority Fix.
    ![Analysis Report Example](./images/Ghost%20Coach_AnalysisReport.png)
* **Context-Aware Coach Chat:** A built-in chat module that remembers your specific session feedback, allowing you to ask follow-up questions about drills and techniques.
    ![AI Chat Interaction](./images/Ghost%20Coach_AIChat.png)
* **Progress Tracking & Comparison:** View a history of all past training sessions and use the side-by-side comparison tool to track score improvements and verify technique corrections over time.
    ![Session Comparison UI](./images/Ghost%20Coach_CompareSession.png)

---

## 🚀 Quick Start (Under 5 Minutes)

### Prerequisites

- **Java 17+** and **Maven** (For the backend server)
- **Node.js (v18+)** and **npm** (To build and run the React frontend)
- **MySQL** (Running locally on port 3306)
- A **Google Gemini API Key** (from Google AI Studio)

### 1. Database Setup

Open your MySQL terminal or Workbench and run:

```sql
CREATE DATABASE ghostcoach;
```

> **Note:** Spring Boot will automatically generate the required tables upon startup.

### 2. Backend Setup (Spring Boot)

1. Navigate to the backend folder.
2. Open `src/main/resources/application.properties` and update:

```properties
spring.datasource.username=root
spring.datasource.password=your_password

gemini.api.key=your_gemini_api_key
```

> The repository contains placeholder values only. Add your local MySQL credentials and Gemini API key before running the application.

3. Run the backend server:

```bash
./mvnw spring-boot:run
```

The server will start on:

```
http://localhost:8080
```

### 3. Frontend Setup (React)

1. Navigate to the frontend folder.

2. Install dependencies:

```bash
npm install
```

3. Start the Vite development server:

```bash
npm run dev
```

The frontend will be available at:

```
http://localhost:5173
```

---

## 🏗️ Architecture Decisions

This application follows a decoupled client-server architecture:

### Frontend (React 19 + Vite)

Chosen for rapid UI development and component reusability. Vite drastically reduces build times compared to Webpack. State is managed locally, and styling is handled via Tailwind CSS for a responsive, modern dashboard experience.

### Backend (Java Spring Boot 3.5)

Acts as a robust, stateless REST API. It handles multipart file uploads, parses AI responses safely, and manages CORS policies.

### Database (MySQL + Spring Data JPA)

A relational database is the perfect fit for structured coaching data, cleanly linking users to their historical coaching sessions.

### AI Integration (Gemini 2.5 Flash)

Instead of using heavy third-party SDKs, the backend uses Spring's native `RestTemplate` to communicate directly with Google's API, keeping the application lightweight while leveraging cutting-edge multimodal vision models.

---

## 📡 Key API Endpoints

| Method | Endpoint | Description |
|----------|----------|-------------|
| POST | /api/analyze | Upload image and get coaching analysis |
| GET | /api/sessions | Retrieve user session history |
| POST | /api/chat | Ask follow-up coaching questions |
| GET | /api/compare | Compare previous sessions |

---

## 🧠 AI Prompt Engineering & Design

The core value of Ghost Coach relies on highly engineered prompts to guarantee reliable, actionable data from the LLM.

### 1. Context-Aware Injection

Instead of a generic prompt, the system injects the user's specific context (e.g., **"Advanced Batsman"**) directly into the AI's instructions.

- A beginner receives fundamental advice.
- An advanced player receives nuanced micro-adjustments.

### 2. Strict JSON Forcing & Safe Extraction

Because LLMs are naturally conversational, they can easily break UI components if they return unexpected formats.

The prompt strictly demands a precise JSON schema. The backend then uses Jackson's `JsonNode` to safely parse the response, stripping out unpredictable markdown blocks and ensuring safe fallbacks (preventing null database saves) if the AI hallucinates.

### 3. Contextual Chat Memory

For the follow-up AI chat feature, the backend fetches the `priorityFix` from the specific database session and injects it into a secondary prompt.

This gives the AI isolated "memory," allowing it to provide highly relevant answers about a previous drill rather than generic cricket advice.

---

## 🚧 Known Limitations & Technical Debt

To deliver a functional, end-to-end MVP within the timeline, certain architectural tradeoffs were made:

### Authentication

User IDs and profiles are currently managed via React Local Storage.

A production implementation would use:

- Spring Security
- BCrypt password hashing
- JWT authentication and authorization

### File Storage

Images are passed as Base64 strings to the AI, and local placeholders are saved in the database.

A scalable version would:

- Upload images to AWS S3 or Google Cloud Storage
- Store only the CDN URL in MySQL

### Chat Persistence

Currently, the AI follow-up chat is stateless and exists only in the React UI layer.

Navigating away clears the chat history.

---

## 🔮 What I Would Build Next

If Ghost Coach were scaling to real-world cricket academies, the immediate roadmap would include:

### Visual Bounding Boxes

Utilizing the Vision model's coordinate data to draw lines directly on the user's uploaded image, such as:

- Highlighting elbow angle
- Highlighting foot placement

### Video Analysis

Upgrading from static images to short video uploads using backend processing tools like FFmpeg to:

- Extract keyframes
- Analyze the kinematic chain of a shot

### Academy Dashboards

A secondary role-based view where human coaches can:

- Log in securely
- View AI reports for all students
- Track aggregate academy progress over time

---

## 📄 License

This project Ghost Coach was created as a technical assessment project focused on AI-powered sports coaching and full-stack application development.