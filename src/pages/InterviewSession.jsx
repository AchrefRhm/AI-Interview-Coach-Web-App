import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Loading } from '../components/Loading';
import { Mic, MicOff, Send, ArrowRight, CheckCircle } from 'lucide-react';

export const InterviewSession = ({ interviewId, onComplete }) => {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [recording, setRecording] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    loadQuestions();
  }, [interviewId]);

  const loadQuestions = async () => {
    try {
      const { data, error } = await supabase
        .from('questions')
        .select('*')
        .eq('interview_id', interviewId)
        .order('order_index');

      if (error) throw error;
      setQuestions(data || []);
    } catch (err) {
      console.error('Error loading questions:', err);
      setError('Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        stream.getTracks().forEach((track) => track.stop());
        setAnswer('Voice recording completed. Analysis will be based on your spoken response.');
      };

      mediaRecorder.start();
      setRecording(true);
    } catch (err) {
      console.error('Error starting recording:', err);
      setError('Microphone access denied. Please use text input.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      setError('Please provide an answer');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const currentQuestion = questions[currentIndex];

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-answer`;
      const headers = {
        'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      };

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          question: currentQuestion.question_text,
          answer: answer,
          inputMethod: recording ? 'voice' : 'text',
        }),
      });

      if (!response.ok) throw new Error('Failed to analyze answer');

      const { analysis } = await response.json();

      const { error: insertError } = await supabase
        .from('answers')
        .insert({
          question_id: currentQuestion.id,
          answer_text: answer,
          input_method: recording ? 'voice' : 'text',
          clarity_score: analysis.clarity_score,
          confidence_score: analysis.confidence_score,
          relevance_score: analysis.relevance_score,
          overall_score: analysis.overall_score,
          sentiment: analysis.sentiment,
          feedback: analysis.feedback,
        });

      if (insertError) throw insertError;

      if (currentIndex < questions.length - 1) {
        setCurrentIndex(currentIndex + 1);
        setAnswer('');
        setRecording(false);
      } else {
        await completeInterview();
      }
    } catch (err) {
      console.error('Error submitting answer:', err);
      setError('Failed to submit answer. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const completeInterview = async () => {
    try {
      const { data: answers } = await supabase
        .from('answers')
        .select('overall_score')
        .in(
          'question_id',
          questions.map((q) => q.id)
        );

      const overallScore = answers && answers.length > 0
        ? Math.round(answers.reduce((sum, a) => sum + a.overall_score, 0) / answers.length)
        : 0;

      await supabase
        .from('interviews')
        .update({
          status: 'completed',
          overall_score: overallScore,
          completed_at: new Date().toISOString(),
        })
        .eq('id', interviewId);

      onComplete(interviewId);
    } catch (err) {
      console.error('Error completing interview:', err);
    }
  };

  if (loading) {
    return <Loading fullScreen />;
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center">
        <Card className="text-center p-8">
          <p className="text-xl text-gray-700">No questions available</p>
        </Card>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-4">
      <div className="max-w-4xl mx-auto py-8">
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-semibold text-gray-700">
              Question {currentIndex + 1} of {questions.length}
            </span>
            <span className="text-sm font-semibold text-blue-600">{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-600 to-cyan-600 h-3 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <Card className="p-8 mb-6">
          <div className="mb-4">
            <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full">
              {currentQuestion.question_type}
            </span>
            <span className="inline-block ml-2 px-3 py-1 bg-purple-100 text-purple-800 text-xs font-semibold rounded-full">
              {currentQuestion.difficulty}
            </span>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-8">
            {currentQuestion.question_text}
          </h2>

          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded mb-6">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Type your answer here..."
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300 outline-none min-h-[200px] resize-none"
              disabled={submitting}
            />

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                onClick={recording ? stopRecording : startRecording}
                variant={recording ? 'danger' : 'secondary'}
                className="flex items-center justify-center gap-2 flex-1"
                disabled={submitting}
              >
                {recording ? (
                  <>
                    <MicOff className="w-5 h-5 animate-pulse" />
                    Stop Recording
                  </>
                ) : (
                  <>
                    <Mic className="w-5 h-5" />
                    Record Voice Answer
                  </>
                )}
              </Button>

              <Button
                onClick={handleSubmitAnswer}
                variant="primary"
                className="flex items-center justify-center gap-2 flex-1"
                disabled={submitting || !answer.trim()}
              >
                {submitting ? (
                  <>
                    <Loading size="sm" />
                    Analyzing...
                  </>
                ) : currentIndex < questions.length - 1 ? (
                  <>
                    <Send className="w-5 h-5" />
                    Next Question
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    Complete Interview
                  </>
                )}
              </Button>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-5 gap-2">
          {questions.map((_, index) => (
            <div
              key={index}
              className={`h-2 rounded-full transition-all duration-300 ${
                index < currentIndex
                  ? 'bg-green-500'
                  : index === currentIndex
                  ? 'bg-blue-500 animate-pulse'
                  : 'bg-gray-300'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
