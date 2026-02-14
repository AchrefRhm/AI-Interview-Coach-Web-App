/*
  # AI Interview Coach Database Schema

  ## Overview
  Complete schema for the AI Interview Coach application that stores interview sessions,
  questions, answers, and performance analytics.

  ## New Tables
  
  ### 1. `interviews`
  Stores interview session information
  - `id` (uuid, primary key) - Unique identifier for each interview
  - `user_id` (uuid, foreign key to auth.users) - Owner of the interview
  - `title` (text) - Interview title/position
  - `cv_url` (text) - URL to uploaded CV file in storage
  - `status` (text) - Interview status: 'pending', 'in_progress', 'completed'
  - `overall_score` (integer) - Final score (0-100)
  - `created_at` (timestamptz) - When interview was created
  - `completed_at` (timestamptz) - When interview was completed
  
  ### 2. `questions`
  Stores AI-generated interview questions
  - `id` (uuid, primary key) - Unique identifier
  - `interview_id` (uuid, foreign key to interviews) - Associated interview
  - `question_text` (text) - The actual question
  - `question_type` (text) - Type: 'technical', 'behavioral', 'situational'
  - `difficulty` (text) - Difficulty level: 'easy', 'medium', 'hard'
  - `order_index` (integer) - Order in the interview
  - `created_at` (timestamptz) - When question was generated
  
  ### 3. `answers`
  Stores user answers with AI analysis
  - `id` (uuid, primary key) - Unique identifier
  - `question_id` (uuid, foreign key to questions) - Associated question
  - `answer_text` (text) - User's answer
  - `input_method` (text) - How answered: 'text' or 'voice'
  - `clarity_score` (integer) - Clarity score (0-100)
  - `confidence_score` (integer) - Confidence score (0-100)
  - `relevance_score` (integer) - Relevance score (0-100)
  - `overall_score` (integer) - Overall answer score (0-100)
  - `feedback` (text) - AI-generated feedback
  - `sentiment` (text) - Detected sentiment: 'positive', 'neutral', 'negative'
  - `created_at` (timestamptz) - When answer was submitted

  ## Security
  - Enable RLS on all tables
  - Users can only access their own interviews and related data
  - Authenticated users only

  ## Notes
  1. CV files will be stored in Supabase Storage bucket 'cvs'
  2. All scores are on a 0-100 scale
  3. Interview flow: pending → in_progress → completed
*/

-- Create interviews table
CREATE TABLE IF NOT EXISTS interviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  cv_url text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  overall_score integer DEFAULT 0 CHECK (overall_score >= 0 AND overall_score <= 100),
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

-- Create questions table
CREATE TABLE IF NOT EXISTS questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_id uuid REFERENCES interviews(id) ON DELETE CASCADE NOT NULL,
  question_text text NOT NULL,
  question_type text DEFAULT 'technical' CHECK (question_type IN ('technical', 'behavioral', 'situational')),
  difficulty text DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  order_index integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create answers table
CREATE TABLE IF NOT EXISTS answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid REFERENCES questions(id) ON DELETE CASCADE NOT NULL,
  answer_text text NOT NULL,
  input_method text DEFAULT 'text' CHECK (input_method IN ('text', 'voice')),
  clarity_score integer DEFAULT 0 CHECK (clarity_score >= 0 AND clarity_score <= 100),
  confidence_score integer DEFAULT 0 CHECK (confidence_score >= 0 AND confidence_score <= 100),
  relevance_score integer DEFAULT 0 CHECK (relevance_score >= 0 AND relevance_score <= 100),
  overall_score integer DEFAULT 0 CHECK (overall_score >= 0 AND overall_score <= 100),
  feedback text,
  sentiment text DEFAULT 'neutral' CHECK (sentiment IN ('positive', 'neutral', 'negative')),
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_interviews_user_id ON interviews(user_id);
CREATE INDEX IF NOT EXISTS idx_interviews_status ON interviews(status);
CREATE INDEX IF NOT EXISTS idx_questions_interview_id ON questions(interview_id);
CREATE INDEX IF NOT EXISTS idx_answers_question_id ON answers(question_id);

-- Enable Row Level Security
ALTER TABLE interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE answers ENABLE ROW LEVEL SECURITY;

-- RLS Policies for interviews table
CREATE POLICY "Users can view own interviews"
  ON interviews FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own interviews"
  ON interviews FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own interviews"
  ON interviews FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own interviews"
  ON interviews FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for questions table
CREATE POLICY "Users can view questions from own interviews"
  ON questions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM interviews
      WHERE interviews.id = questions.interview_id
      AND interviews.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create questions for own interviews"
  ON questions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM interviews
      WHERE interviews.id = questions.interview_id
      AND interviews.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update questions from own interviews"
  ON questions FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM interviews
      WHERE interviews.id = questions.interview_id
      AND interviews.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM interviews
      WHERE interviews.id = questions.interview_id
      AND interviews.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete questions from own interviews"
  ON questions FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM interviews
      WHERE interviews.id = questions.interview_id
      AND interviews.user_id = auth.uid()
    )
  );

-- RLS Policies for answers table
CREATE POLICY "Users can view answers from own interviews"
  ON answers FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM questions
      JOIN interviews ON interviews.id = questions.interview_id
      WHERE questions.id = answers.question_id
      AND interviews.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create answers for own interviews"
  ON answers FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM questions
      JOIN interviews ON interviews.id = questions.interview_id
      WHERE questions.id = answers.question_id
      AND interviews.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update answers from own interviews"
  ON answers FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM questions
      JOIN interviews ON interviews.id = questions.interview_id
      WHERE questions.id = answers.question_id
      AND interviews.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM questions
      JOIN interviews ON interviews.id = questions.interview_id
      WHERE questions.id = answers.question_id
      AND interviews.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete answers from own interviews"
  ON answers FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM questions
      JOIN interviews ON interviews.id = questions.interview_id
      WHERE questions.id = answers.question_id
      AND interviews.user_id = auth.uid()
    )
  );

-- Create storage bucket for CVs
INSERT INTO storage.buckets (id, name, public)
VALUES ('cvs', 'cvs', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for CV uploads
CREATE POLICY "Users can upload own CVs"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'cvs' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view own CVs"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'cvs' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete own CVs"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'cvs' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );