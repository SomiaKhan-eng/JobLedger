<div align="center">

# JobLedger — AI-Powered Job Application Tracker

### Track every application, upload your CV, and get AI-driven match analysis against job descriptions

![React](https://img.shields.io/badge/React-6E40C9?style=for-the-badge&logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-6E40C9?style=for-the-badge&logo=node.js&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-6E40C9?style=for-the-badge&logo=mysql&logoColor=white)
![AWS](https://img.shields.io/badge/AWS-6E40C9?style=for-the-badge&logo=amazonaws&logoColor=white)

</div>

---

## About

JobLedger is a full-stack job application tracker built for software engineers actively in the job hunt. Beyond storing applications, it integrates with AWS Bedrock (Claude Haiku) to analyse your uploaded CV against a job description and return an honest match score, skill gaps, tailored suggestions, and predicted interview questions.

It also pulls your live GitHub profile data — repos, languages, top projects — and feeds that into the AI analysis alongside your CV for a more complete picture.

Built as a Web Engineering course project (6th semester, University of Lahore).

---

## Features

- **Application dashboard** — track every job with status, deadline, role, company, and notes
- **Status pipeline** — Applied / Interview / Offered / Rejected with live counts and visual breakdown
- **CV upload** — PDF stored securely in AWS S3, attached to your profile
- **AI match analysis** — sends CV text + GitHub data + job description to Claude Haiku via AWS Bedrock and returns:
  - Match percentage (0–100)
  - Missing skills
  - Improvement suggestions
  - Predicted interview questions
- **GitHub integration** — auto-fetches public repos, language breakdown, and top projects from your linked GitHub
- **Authentication** — JWT-based register/login with protected routes
- **Profile and settings** — update your name, GitHub link, and CV from one place

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React · Vite · CSS |
| Backend | Node.js · Express |
| Database | MySQL |
| Auth | JWT · bcrypt |
| File Storage | AWS S3 |
| AI Analysis | AWS Bedrock (Claude Haiku) |
| PDF Parsing | pdfreader |

---

## Getting Started

```bash
# Clone the repository
git clone https://github.com/SomiaKhan-eng/JobLedger.git
cd JobLedger
```

**Backend setup**

```bash
cd server
npm install
cp .env.example .env
# Fill in your MySQL credentials, JWT secret, and AWS keys in .env
node server.js
```

**Frontend setup**

```bash
cd client
npm install
npm run dev
```

Then open `http://localhost:5173` in your browser.

> Never commit your real `.env` file — it is excluded via `.gitignore`. Use `.env.example` as the template.
> AWS credentials require S3 and Bedrock access enabled for your IAM user.

---

## Project Structure

```
JobLedger/
├── client/
│   ├── src/
│   │   ├── components/     # Navbar
│   │   ├── pages/          # Dashboard, Applications, AddJob, AIAnalysis, Profile, Settings, Auth
│   │   ├── services/       # API service layer
│   │   └── styles/         # Global CSS
│   └── vite.config.js
├── server/
│   ├── config/
│   │   ├── db.js           # MySQL connection
│   │   └── aws.js          # S3 and Bedrock clients
│   ├── controllers/        # authController, jobController, aiController
│   ├── middleware/         # JWT auth middleware
│   ├── routes/             # authRoutes, jobRoutes, aiRoutes
│   ├── server.js
│   └── .env.example
├── job ledger.sql           # Database schema
└── .gitignore
```

---

## Database

MySQL schema (`job ledger.sql`) with tables for users, jobs, and AI analysis results. Foreign keys enforce per-user data isolation.

---

## Author

**Somia Khan** — [GitHub](https://github.com/SomiaKhan-eng)
