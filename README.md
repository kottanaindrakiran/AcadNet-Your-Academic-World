# AcadNet — Your Academic World

**AcadNet** is an intelligent social networking framework designed specifically for academic communities, including students and alumni. It leverages context-aware ranking algorithms and a robust verification pipeline to ensure a secure, relevant, and engaging environment for academic collaboration.

---

## 🚀 Key Features

### 🏛️ Intelligent Feed Algorithm
At the heart of AcadNet is a **5-tier ranking system** that ensures users see the most relevant academic content. The algorithm calculates scores based on:
- **User Interests & Skills**: High weights for content matching your academic profile.
- **Engagement Depth**: Prioritizes discussions and shares over simple likes.
- **Post Freshness**: Dynamic weight decay to ensure the feed stays current.
- **Verification Bonus**: Posts from verified users and projects carry higher visibility.

### 🛡️ Secure 3-Stage Identity Verification
AcadNet implements a state-of-the-art verification flow to prevent impersonation:
1.  **Live Selfie**: Real-time liveness check with front camera.
2.  **Document OCR**: Automated extraction of name, college, and batch year from student IDs or certificates using Tesseract and OpenCV.
3.  **Identity Matching**: A multi-point scoring system (Face Match + Text Consistency) that requires a 75/100 threshold for account activation.

### 💼 Academic Portfolios
Users can showcase their verified projects, skills, and academic achievements. Features include:
- **Project Recommendations**: AI-driven discovery of similar academic projects.
- **Verified Badges**: Automatic verification of student/alumni status.

### 📡 Real-time Communication
Integrated **WebRTC** signaling allows for low-latency peer-to-peer communication among community members.

---

## 🛠️ Architecture & Tech Stack

AcadNet uses a modern microservices architecture, fully dockerized for seamless deployment.

### Backend (Spring Boot)
- **Framework**: Spring Boot 3.2 (Java 17)
- **Security**: Spring Security with JWT & Supabase Auth integration.
- **Persistence**: PostgreSQL for structured data, Redis for feed caching and performance.
- **Integrations**: Firebase Admin (FCM), Spring Mail (OTP).

### AI & OCR Services (FastAPI / Python)
- **Engines**: OpenCV for image processing, Tesseract for OCR.
- **Logic**: Fuzzy string matching for name/college validation.
- **Ranking**: Weighted scoring service for the academic feed.

### Frontend (React)
- **Stack**: React (TypeScript) + Vite + Tailwind CSS.
- **UI/UX**: Framer Motion for smooth transitions, Lucide Icons for clarity.
- **State**: Responsive state machines for complex multi-stage registration.

---

## 📦 Getting Started

### Prerequisites
- Docker & Docker Compose
- Node.js (for local frontend development)
- Java 17 & Maven (for local backend development)

### Deployment with Docker
The easiest way to run AcadNet is using the provided scripts:

```bash
# Start the entire stack
./start.sh  # (Windows: start.bat)

# Reset environment and rebuild
./reset.sh  # (Windows: reset.bat)

# Stop all services
./stop.sh   # (Windows: stop.bat)
```

Alternatively, use Docker Compose directly:
```bash
docker-compose up -d --build
```

### Environment Configuration
Ensure your `.env` file is populated at the root directory. Required keys include:
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_STORAGE_BUCKET`
- `MAIL_USERNAME`, `MAIL_PASSWORD` (for OTP)
- `JWT_SECRET`

---

## 📂 Project Structure
- `/acadnet-backend`: Spring Boot API service.
- `/acadnet-ocr-service`: Python OCR and Image Quality service.
- `/acadnet-ai-service`: Research-based recommendation engine.
- `/acadconnect-hub-main`: React frontend application.
- `docker-compose.yml`: Orchestration for all services.

---

## 📄 License & Credits
Developed as an intelligent framework for academic communities.
**Authors**: [LEAVE BLANK for Submission]
**Affiliation**: SRM Institute of Science and Technology, Kattankulathur, Chennai.
