# 🎯 AI Interview Coach

<div align="center">

![AI Interview Coach](https://img.shields.io/badge/AI-Interview%20Coach-blue?style=for-the-badge&logo=ai&logoColor=white)
![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Database-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

**An intelligent, full-stack web application that helps you ace your interviews with AI-powered coaching**

[Features](#-features) • [Demo](#-demo) • [Installation](#-installation) • [Usage](#-usage) • [Tech Stack](#-tech-stack) • [License](#-license)

</div>

---

## 🌟 Features

### 🤖 AI-Powered Intelligence
- **Smart Question Generation**: AI analyzes your CV/Resume and generates personalized interview questions based on your experience, skills, and job title
- **Real-time Answer Analysis**: Advanced AI evaluation of your responses with detailed scoring on clarity, confidence, and relevance
- **Sentiment Analysis**: Detects the tone and sentiment of your answers to help you project the right attitude
- **Constructive Feedback**: Get specific, actionable advice on how to improve each answer

### 💼 Complete Interview Management
- **CV Upload**: Simple drag-and-drop PDF upload for your resume
- **Multiple Input Methods**: Answer questions via text or voice recording
- **Question Variety**: Mix of technical, behavioral, and situational questions tailored to your background
- **Interview History**: Track all your practice sessions in one place
- **Progress Tracking**: Monitor your improvement over time

### 📊 Advanced Analytics Dashboard
- **Comprehensive Scoring**: Overall scores plus breakdown by clarity, confidence, and relevance
- **Beautiful Visualizations**: Interactive charts and graphs using Recharts
  - Bar charts showing performance per question
  - Radar charts displaying your skill profile
- **Detailed Results**: Question-by-question feedback with specific improvement suggestions
- **Performance Metrics**: Track completion rates and average scores

### 🎨 Modern User Experience
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices
- **Smooth Animations**: Beautiful, subtle animations enhance the user experience
- **Intuitive Navigation**: Clean, modern interface that's easy to use
- **Real-time Updates**: Instant feedback and progress indicators
- **Gradient Themes**: Eye-catching color schemes with professional gradients

### 🔐 Secure Authentication
- **Email/Password Authentication**: Powered by Supabase Auth
- **Row-Level Security**: Your data is completely private and secure
- **Session Management**: Persistent login with automatic session handling

---

## 🎬 Demo

### Login & Dashboard
Beautiful authentication pages with animated backgrounds and smooth transitions. The dashboard provides a complete overview of your interview practice journey.

### Upload CV & Generate Questions
Drag-and-drop your resume, and watch as AI generates personalized interview questions instantly.

### Interview Session
Answer questions with text or voice input. Real-time progress tracking keeps you motivated.

### Results & Analytics
Comprehensive results page with detailed charts, scores, and AI-generated feedback for every answer.

---

## 🚀 Installation

### Prerequisites
- Node.js 18+ installed
- A Supabase account (free tier works great!)
- Git installed on your machine

### Step 1: Clone the Repository
```bash
git clone https://github.com/yourusername/ai-interview-coach.git
cd ai-interview-coach
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Set Up Supabase

1. Create a new project on [Supabase](https://supabase.com)
2. The database schema is already set up via migrations
3. The edge functions are already deployed
4. Get your project URL and anon key from Project Settings → API

### Step 4: Configure Environment Variables

Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Step 5: Run the Application

Development mode:
```bash
npm run dev
```

Build for production:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

---

## 📖 Usage

### 1. Sign Up / Login
Create a new account or log in with your existing credentials.

### 2. Create a New Interview
- Click "New Interview" on the dashboard
- Enter the job title/position you're interviewing for
- Upload your CV/Resume (PDF format)
- Click "Generate Interview Questions"

### 3. Answer Questions
- Read each question carefully
- Type your answer or use voice recording
- Submit and move to the next question
- Complete all questions to finish the interview

### 4. Review Results
- View your overall score and detailed metrics
- Analyze performance charts and graphs
- Read AI-generated feedback for each answer
- Identify areas for improvement

### 5. Practice & Improve
- Create multiple interview sessions
- Track your progress over time
- Watch your scores improve with practice

---

## 🛠️ Tech Stack

### Frontend
- **React 18.3** - Modern UI library with hooks
- **Tailwind CSS 3.4** - Utility-first CSS framework
- **Lucide React** - Beautiful, consistent icons
- **Recharts 2.12** - Powerful charting library

### Backend & Database
- **Supabase** - Complete backend solution
  - PostgreSQL database with Row-Level Security
  - Authentication & user management
  - Storage for CV files
  - Edge Functions for AI processing

### AI & ML
- **OpenAI GPT-4** - Question generation and answer analysis
- Custom prompts for interview coaching
- Sentiment analysis and confidence scoring

### Development Tools
- **Vite 5.4** - Lightning-fast build tool
- **ESLint** - Code quality and consistency
- **PostCSS & Autoprefixer** - CSS processing

---

## 📁 Project Structure

```
ai-interview-coach/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Button.jsx
│   │   ├── Card.jsx
│   │   ├── Input.jsx
│   │   └── Loading.jsx
│   ├── contexts/            # React contexts
│   │   └── AuthContext.jsx
│   ├── pages/              # Page components
│   │   ├── Login.jsx
│   │   ├── Signup.jsx
│   │   ├── Dashboard.jsx
│   │   ├── NewInterview.jsx
│   │   ├── InterviewSession.jsx
│   │   └── Results.jsx
│   ├── lib/                # Utilities and configs
│   │   └── supabase.js
│   ├── utils/              # Helper functions
│   │   └── pdfParser.js
│   ├── App.jsx             # Main app component
│   ├── main.jsx            # Entry point
│   └── index.css           # Global styles
├── supabase/
│   └── functions/          # Edge functions
│       ├── generate-questions/
│       └── analyze-answer/
├── public/                 # Static assets
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

---

## 🔒 Security Features

- **Row-Level Security (RLS)**: All database tables are protected with RLS policies
- **User Isolation**: Users can only access their own data
- **Secure File Storage**: CV files are stored securely in Supabase Storage with access controls
- **Authentication**: Industry-standard JWT-based authentication
- **Environment Variables**: Sensitive keys stored securely in environment variables

---

## 🌈 Features in Detail

### Question Generation Algorithm
The AI analyzes your CV to understand:
- Your technical skills and experience level
- Past roles and achievements
- Career progression and trajectory
- Relevant technologies and tools

Based on this analysis, it generates:
- Technical questions matching your skill set
- Behavioral questions based on your experience
- Situational questions appropriate for your level
- Mix of easy, medium, and hard questions

### Answer Analysis System
Each answer is evaluated on multiple dimensions:

**Clarity (0-100)**
- Structure and organization
- Communication effectiveness
- Ease of understanding

**Confidence (0-100)**
- Certainty in your response
- Assertiveness and conviction
- Professional tone

**Relevance (0-100)**
- How well you addressed the question
- Use of relevant examples
- Appropriateness of content

**Overall Score (0-100)**
- Combined assessment
- Holistic quality evaluation

---

## 🎨 Design Philosophy

The application follows modern design principles:

- **Gradient Aesthetics**: Professional blue-cyan gradients throughout
- **Smooth Animations**: Subtle blob animations, shake effects, and fade-ins
- **Responsive Layout**: Mobile-first design that scales beautifully
- **Accessibility**: High contrast ratios and semantic HTML
- **User Feedback**: Loading states, progress indicators, and clear error messages

---

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 🐛 Known Issues & Roadmap

### Current Limitations
- Voice recording uses basic browser API (no advanced processing yet)
- PDF parsing is simplified (works best with text-based PDFs)
- Mock AI responses when OpenAI key is not configured

### Future Enhancements
- [ ] Support for more file formats (DOCX, TXT)
- [ ] Advanced voice analysis (tone, pace, filler words)
- [ ] Interview preparation resources and tips
- [ ] Mock interview scheduling
- [ ] Comparison with industry benchmarks
- [ ] Export results as PDF reports
- [ ] Multiple language support
- [ ] Video interview practice
- [ ] Custom question sets
- [ ] Team/organization features

---

## 📝 License

This project is licensed under the **MIT License** - see below for details:

```
MIT License

Copyright (c) 2024 Achref Rhouma

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 👨‍💻 Created By

**Achref Rhouma**

This project was created with passion and dedication to help job seekers prepare for interviews and land their dream jobs. If you find this helpful, please consider:

- ⭐ Starring the repository
- 🐛 Reporting bugs or requesting features
- 🤝 Contributing to the project
- 📢 Sharing with others who might benefit

---

## 🙏 Acknowledgments

- **Supabase** - For providing an amazing backend platform
- **OpenAI** - For powerful AI capabilities
- **React Team** - For the incredible React library
- **Tailwind CSS** - For making styling a breeze
- **Recharts** - For beautiful data visualizations
- **Lucide** - For clean, modern icons

---

## 📧 Contact & Support

If you have questions, suggestions, or need support:

- Create an issue on GitHub
- Email: achref.rhouma@example.com
- Twitter: @achrefrhouma

---

<div align="center">

**Made with ❤️ by Achref Rhouma**

*Happy interviewing! May this tool help you land your dream job.* 🚀

</div>
