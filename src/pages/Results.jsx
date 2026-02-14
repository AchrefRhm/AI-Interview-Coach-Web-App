import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Loading } from '../components/Loading';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';
import {
  Award,
  TrendingUp,
  ThumbsUp,
  MessageSquare,
  Home,
  Download,
  Lightbulb,
} from 'lucide-react';

export const Results = ({ interviewId, onBackToDashboard }) => {
  const [interview, setInterview] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadResults();
  }, [interviewId]);

  const loadResults = async () => {
    try {
      const { data: interviewData } = await supabase
        .from('interviews')
        .select('*')
        .eq('id', interviewId)
        .single();

      const { data: questionsData } = await supabase
        .from('questions')
        .select('*')
        .eq('interview_id', interviewId)
        .order('order_index');

      const questionIds = questionsData?.map((q) => q.id) || [];

      const { data: answersData } = await supabase
        .from('answers')
        .select('*')
        .in('question_id', questionIds);

      setInterview(interviewData);
      setQuestions(questionsData || []);
      setAnswers(answersData || []);
    } catch (err) {
      console.error('Error loading results:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading fullScreen />;
  }

  if (!interview) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center">
        <Card className="text-center p-8">
          <p className="text-xl text-gray-700">Interview not found</p>
        </Card>
      </div>
    );
  }

  const avgClarity = answers.reduce((sum, a) => sum + a.clarity_score, 0) / answers.length;
  const avgConfidence = answers.reduce((sum, a) => sum + a.confidence_score, 0) / answers.length;
  const avgRelevance = answers.reduce((sum, a) => sum + a.relevance_score, 0) / answers.length;

  const chartData = answers.map((answer, index) => ({
    name: `Q${index + 1}`,
    Clarity: answer.clarity_score,
    Confidence: answer.confidence_score,
    Relevance: answer.relevance_score,
    Overall: answer.overall_score,
  }));

  const radarData = [
    { metric: 'Clarity', score: Math.round(avgClarity) },
    { metric: 'Confidence', score: Math.round(avgConfidence) },
    { metric: 'Relevance', score: Math.round(avgRelevance) },
  ];

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    return 'Needs Improvement';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-4">
      <div className="max-w-7xl mx-auto py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Interview Results</h1>
            <p className="text-gray-600">{interview.title}</p>
          </div>
          <Button onClick={onBackToDashboard} className="flex items-center gap-2">
            <Home className="w-5 h-5" />
            Back to Dashboard
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="text-center border-l-4 border-blue-600">
            <Award className="w-12 h-12 text-blue-600 mx-auto mb-3" />
            <p className="text-gray-600 text-sm font-medium">Overall Score</p>
            <p className={`text-4xl font-bold mt-2 ${getScoreColor(interview.overall_score)}`}>
              {interview.overall_score}%
            </p>
            <p className="text-sm text-gray-600 mt-2">{getScoreLabel(interview.overall_score)}</p>
          </Card>

          <Card className="text-center border-l-4 border-green-600">
            <TrendingUp className="w-12 h-12 text-green-600 mx-auto mb-3" />
            <p className="text-gray-600 text-sm font-medium">Clarity</p>
            <p className={`text-4xl font-bold mt-2 ${getScoreColor(avgClarity)}`}>
              {Math.round(avgClarity)}%
            </p>
          </Card>

          <Card className="text-center border-l-4 border-purple-600">
            <ThumbsUp className="w-12 h-12 text-purple-600 mx-auto mb-3" />
            <p className="text-gray-600 text-sm font-medium">Confidence</p>
            <p className={`text-4xl font-bold mt-2 ${getScoreColor(avgConfidence)}`}>
              {Math.round(avgConfidence)}%
            </p>
          </Card>

          <Card className="text-center border-l-4 border-orange-600">
            <MessageSquare className="w-12 h-12 text-orange-600 mx-auto mb-3" />
            <p className="text-gray-600 text-sm font-medium">Relevance</p>
            <p className={`text-4xl font-bold mt-2 ${getScoreColor(avgRelevance)}`}>
              {Math.round(avgRelevance)}%
            </p>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <h3 className="text-xl font-bold text-gray-900 mb-6">Performance by Question</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Clarity" fill="#10b981" />
                <Bar dataKey="Confidence" fill="#8b5cf6" />
                <Bar dataKey="Relevance" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card>
            <h3 className="text-xl font-bold text-gray-900 mb-6">Overall Performance Profile</h3>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="metric" />
                <PolarRadiusAxis domain={[0, 100]} />
                <Radar name="Score" dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </Card>
        </div>

        <Card>
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Lightbulb className="w-6 h-6 text-yellow-600" />
            Detailed Feedback
          </h3>
          <div className="space-y-6">
            {questions.map((question, index) => {
              const answer = answers.find((a) => a.question_id === question.id);
              if (!answer) return null;

              return (
                <div
                  key={question.id}
                  className="border-l-4 border-blue-500 bg-blue-50 p-6 rounded-r-lg"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 mb-2">
                        Question {index + 1}: {question.question_text}
                      </p>
                      <div className="flex gap-2 mb-3">
                        <span className="inline-block px-2 py-1 bg-blue-200 text-blue-800 text-xs font-semibold rounded">
                          {question.question_type}
                        </span>
                        <span className="inline-block px-2 py-1 bg-purple-200 text-purple-800 text-xs font-semibold rounded">
                          {question.difficulty}
                        </span>
                      </div>
                    </div>
                    <div className="text-center ml-4">
                      <p className={`text-3xl font-bold ${getScoreColor(answer.overall_score)}`}>
                        {answer.overall_score}%
                      </p>
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-lg mb-4">
                    <p className="text-gray-700 text-sm">
                      <strong>Your Answer:</strong> {answer.answer_text}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Clarity</p>
                      <p className={`text-xl font-bold ${getScoreColor(answer.clarity_score)}`}>
                        {answer.clarity_score}%
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Confidence</p>
                      <p className={`text-xl font-bold ${getScoreColor(answer.confidence_score)}`}>
                        {answer.confidence_score}%
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Relevance</p>
                      <p className={`text-xl font-bold ${getScoreColor(answer.relevance_score)}`}>
                        {answer.relevance_score}%
                      </p>
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-lg">
                    <p className="text-gray-900 font-semibold mb-2 flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-yellow-600" />
                      AI Feedback:
                    </p>
                    <p className="text-gray-700 text-sm">{answer.feedback}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <footer className="mt-12 text-center text-gray-600">
          <p className="font-medium">
            Created by <span className="text-blue-600 font-bold">Achref Rhouma</span>
          </p>
          <p className="text-sm mt-2">MIT License - Open Source</p>
        </footer>
      </div>
    </div>
  );
};
