# AI-Powered Resume ATS Checker 🚀

An advanced, full-stack application designed to help job seekers pass automated applicant tracking systems (ATS). The application parses resumes, calculates compatibility scores against job descriptions, highlights missing skills, provides AI-driven bullet-point improvements, and drafts tailored cover letters and recruiter outreach emails.

---

## 🌟 Key Features

### 🔒 Secure Authentication
- **Sign in with Google**: Passwordless OAuth integration using Google Identity Services.
- **Traditional Auth**: JWT-based sign-up and login options.

### 📊 ATS Analysis Dashboard
- **Animated Compatibility Gauge**: Radial progress indicator showing your match level dynamically (Teal for Excellent, Orange for Good, Red for Low).
- **Side-by-Side Keyword Matcher**: Compare matching/extra skills directly with missing keywords at a glance.
- **In-App Resume Editor**: Edit the parsed resume text directly in the browser and trigger instant re-analysis without re-uploading the file.
- **PDF Report Exporter**: Download a beautifully formatted, print-ready PDF containing the entire compatibility score, parsed keywords, and AI suggestions.

### ✉️ AI Assistant
- **AI Cover Letter Generator**: Generates a tailored, professional cover letter based on your resume and the target job description.
- **Cold Email Generator**: Drafts a short, high-impact outreach email to recruiters or hiring managers.
- **Quick Controls**: Copy templates directly to your clipboard with interactive, visual feedback.
- **Gemini Engine**: Powered by `gemini-2.5-flash` with a robust fallback to `gemini-1.5-flash` for high reliability.

### 📈 Historical Analytics
- **Chronological Trend Chart**: Glow-effect area chart showing your resume scores over time.
- **Analysis Management**: View and read past analysis cards or delete records with auto-updating metrics.

### ✉️ Contact Page
- Fully functional contact form that logs submissions directly to MongoDB and dispatches nodemailer email alerts.

---

## 🛠️ Technology Stack

- **Frontend**: React (Vite), Custom CSS (Dark Glassmorphism UI), Google GSI Client.
- **Backend**: Node.js, Express, `google-auth-library`, `jsonwebtoken`, Nodemailer.
- **Database**: MongoDB (Mongoose).
- **AI Integration**: Gemini API (`gemini-2.5-flash`, `gemini-1.5-flash`).

---

## ⚙️ Project Setup & Installation

### Prerequisites
- [Node.js](https://nodejs.org/) installed.
- [MongoDB](https://www.mongodb.com/) running locally or a MongoDB Atlas URI.
- Google Cloud Console account for OAuth Client ID.
- Gemini API Key.

---

### Step 1: Clone the Repository
```bash
git clone https://github.com/Gaddamadithya/ATS-Checker.git
cd ATS-Checker
```

### Step 2: Configure the Backend Server
1. Navigate to the `server` folder:
   ```bash
   cd server
   ```
2. Create a `.env` file and configure the following variables:
   ```env
   PORT=5001
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_signature_secret
   GEMINI_API_KEY=your_gemini_api_key
   GOOGLE_CLIENT_ID=697933303386-n08vgh61id71oj4oq1pvnk394gji54bu.apps.googleusercontent.com
   ```
3. Install dependencies and start the backend development server:
   ```bash
   npm install
   npm run dev
   ```

### Step 3: Configure the Frontend Client
1. Navigate to the `client` folder:
   ```bash
   cd ../client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the client server:
   ```bash
   npm run dev
   ```
4. Access the web interface at **`http://localhost:5173`**.

---

## 📁 Project Structure

```text
ATS-Checker/
├── client/              # React Frontend Application
│   ├── public/
│   ├── src/
│   │   ├── components/  # Home, YourResumes, Login, Register, ProtectedRoute
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── index.html
├── server/              # Express Backend Server
│   ├── controllers/     # Auth, Resume, Contact
│   ├── middleware/      # Auth, Upload
│   ├── models/          # User, Resume, Message
│   ├── routes/          # Auth, Resume
│   ├── utils/           # AI Analyzer, Parser, Extractor, Score Calculator
│   └── server.js
└── README.md            # Project documentation
```
