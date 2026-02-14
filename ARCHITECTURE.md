# AI Interview Coach - Architecture Documentation

This document provides a detailed overview of the AI Interview Coach application architecture.

## Table of Contents
- [Overview](#overview)
- [Technology Stack](#technology-stack)
- [Database Schema](#database-schema)
- [Application Flow](#application-flow)
- [Component Structure](#component-structure)
- [API Integration](#api-integration)
- [Security Model](#security-model)

---

## Overview

AI Interview Coach is a full-stack web application built with React and Supabase. It uses AI to generate personalized interview questions based on a user's CV and provides real-time feedback on their answers.

### Key Features
- User authentication and authorization
- CV/Resume upload and parsing
- AI-powered question generation
- Text and voice answer input
- Real-time answer analysis
- Performance tracking and analytics
- Beautiful data visualizations

---

## Technology Stack

### Frontend
- **React 18.3** - UI library with functional components and hooks
- **Tailwind CSS 3.4** - Utility-first CSS framework
- **Vite 5.4** - Build tool and dev server
- **Recharts 2.12** - Data visualization library
- **Lucide React** - Icon library

### Backend
- **Supabase** - Backend-as-a-Service platform
  - PostgreSQL database
  - Authentication system
  - Storage for file uploads
  - Edge Functions for serverless compute

### AI/ML
- **OpenAI GPT-4o-mini** - Question generation and answer analysis
- Custom prompts for interview coaching context

---

## Database Schema

### Tables

#### interviews
Stores interview session information
```sql
- id (uuid, primary key)
- user_id (uuid, foreign key to auth.users)
- title (text) - Job title/position
- cv_url (text) - URL to CV in storage
- status (text) - 'pending' | 'in_progress' | 'completed'
- overall_score (integer, 0-100)
- created_at (timestamptz)
- completed_at (timestamptz)
```

#### questions
Stores AI-generated questions for each interview
```sql
- id (uuid, primary key)
- interview_id (uuid, foreign key to interviews)
- question_text (text)
- question_type (text) - 'technical' | 'behavioral' | 'situational'
- difficulty (text) - 'easy' | 'medium' | 'hard'
- order_index (integer)
- created_at (timestamptz)
```

#### answers
Stores user answers with AI analysis
```sql
- id (uuid, primary key)
- question_id (uuid, foreign key to questions)
- answer_text (text)
- input_method (text) - 'text' | 'voice'
- clarity_score (integer, 0-100)
- confidence_score (integer, 0-100)
- relevance_score (integer, 0-100)
- overall_score (integer, 0-100)
- feedback (text) - AI-generated feedback
- sentiment (text) - 'positive' | 'neutral' | 'negative'
- created_at (timestamptz)
```

### Storage Buckets

#### cvs
- Stores uploaded CV/Resume files
- Private bucket with RLS policies
- Organized by user ID: `{user_id}/{timestamp}-{filename}`

---

## Application Flow

### 1. Authentication Flow
```
User opens app
  → Sees Login/Signup page
  → Enters credentials
  → Supabase Auth verifies
  → Session created
  → Redirected to Dashboard
```

### 2. Create Interview Flow
```
User clicks "New Interview"
  → Upload CV (PDF)
  → Enter job title
  → Submit
  → CV uploaded to Supabase Storage
  → Text extracted from PDF
  → Edge Function: generate-questions
  → AI analyzes CV and generates questions
  → Questions stored in database
  → Interview status: pending → in_progress
  → Redirected to Interview Session
```

### 3. Answer Questions Flow
```
User sees first question
  → Reads question
  → Types answer OR records voice
  → Submits answer
  → Edge Function: analyze-answer
  → AI analyzes answer quality
  → Scores and feedback stored
  → Next question OR Complete interview
  → Calculate overall score
  → Interview status: in_progress → completed
  → Redirected to Results page
```

### 4. View Results Flow
```
User views Results page
  → Fetch interview data
  → Fetch all questions
  → Fetch all answers with scores
  → Display overall metrics
  → Render charts and graphs
  → Show detailed feedback per question
  → Option to return to Dashboard
```

---

## Component Structure

### Pages
High-level route components that compose the UI

- **Login.jsx** - Authentication (login)
- **Signup.jsx** - Authentication (registration)
- **Dashboard.jsx** - Main dashboard with interview history
- **NewInterview.jsx** - CV upload and interview creation
- **InterviewSession.jsx** - Question answering interface
- **Results.jsx** - Detailed results and analytics

### Components
Reusable UI components

- **Button.jsx** - Styled button with variants
- **Card.jsx** - Container component with shadow
- **Input.jsx** - Form input with label and error handling
- **Loading.jsx** - Loading spinner with variants

### Contexts
React contexts for global state

- **AuthContext.jsx** - Authentication state and methods
  - `user` - Current user object
  - `loading` - Auth loading state
  - `signIn()` - Login function
  - `signUp()` - Registration function
  - `signOut()` - Logout function

### Utils
Helper functions and utilities

- **pdfParser.js** - Extract text from PDF files

### Lib
Configuration and client initialization

- **supabase.js** - Supabase client singleton

---

## API Integration

### Edge Functions

#### generate-questions
**Endpoint:** `/functions/v1/generate-questions`

**Input:**
```json
{
  "cvText": "string",
  "jobTitle": "string",
  "questionCount": 5
}
```

**Output:**
```json
{
  "questions": [
    {
      "question_text": "string",
      "question_type": "technical|behavioral|situational",
      "difficulty": "easy|medium|hard"
    }
  ]
}
```

**Process:**
1. Receives CV text and job title
2. Constructs prompt for OpenAI
3. Calls OpenAI API with GPT-4o-mini
4. Parses JSON response
5. Returns questions array
6. Fallback to mock questions if API unavailable

#### analyze-answer
**Endpoint:** `/functions/v1/analyze-answer`

**Input:**
```json
{
  "question": "string",
  "answer": "string",
  "inputMethod": "text|voice"
}
```

**Output:**
```json
{
  "analysis": {
    "clarity_score": 85,
    "confidence_score": 80,
    "relevance_score": 90,
    "overall_score": 85,
    "sentiment": "positive",
    "feedback": "string"
  }
}
```

**Process:**
1. Receives question and answer
2. Constructs evaluation prompt
3. Calls OpenAI API
4. Parses scores and feedback
5. Returns analysis object
6. Fallback to algorithmic scoring if API unavailable

---

## Security Model

### Authentication
- JWT-based authentication via Supabase Auth
- Email/password authentication
- Secure session management
- Automatic token refresh

### Row-Level Security (RLS)
All database tables have RLS enabled with policies:

**interviews table:**
- Users can only SELECT/INSERT/UPDATE/DELETE their own interviews
- Policy checks: `auth.uid() = user_id`

**questions table:**
- Users can only access questions from their own interviews
- Policy checks ownership through `interviews` table join

**answers table:**
- Users can only access answers from their own interviews
- Policy checks ownership through `questions` and `interviews` table joins

**storage.objects (cvs bucket):**
- Users can only upload/view/delete their own CV files
- File path structure: `{user_id}/{filename}`
- Policy checks: `auth.uid()::text = (storage.foldername(name))[1]`

### Data Protection
- All API requests require authentication token
- Environment variables for sensitive keys
- CORS headers properly configured
- No sensitive data in client-side code

---

## Performance Optimizations

### Frontend
- Code splitting with dynamic imports (potential)
- Lazy loading of components
- Optimized re-renders with React hooks
- Efficient state management

### Backend
- Database indexes on foreign keys
- Efficient queries with proper joins
- Connection pooling via Supabase
- Edge functions for serverless scaling

### Assets
- Optimized build with Vite
- Tree shaking for smaller bundle size
- CSS purging with Tailwind
- Compressed assets in production

---

## Error Handling

### Frontend
- Try-catch blocks for async operations
- User-friendly error messages
- Loading states during operations
- Fallback UI for errors

### Backend
- Error responses from Edge Functions
- Database constraint validation
- Authentication errors handled gracefully
- Network error retry logic

---

## Future Architecture Considerations

### Scalability
- Implement caching layer (Redis)
- Add CDN for static assets
- Database read replicas for heavy reads
- Queue system for AI processing

### Features
- WebSocket for real-time updates
- Background job processing
- Video interview recording
- Advanced analytics pipeline
- Multi-language support

### Monitoring
- Error tracking (Sentry)
- Performance monitoring
- Usage analytics
- Cost tracking for AI API calls

---

## Development Guidelines

### Adding New Features
1. Design database schema changes first
2. Create/update migrations
3. Implement backend logic (Edge Functions if needed)
4. Create frontend components
5. Add proper error handling
6. Test thoroughly
7. Update documentation

### Testing Strategy
- Manual testing for user flows
- Database constraint testing
- API error handling testing
- Cross-browser compatibility
- Mobile responsiveness testing

---

This architecture is designed to be maintainable, scalable, and secure while providing an excellent user experience.
