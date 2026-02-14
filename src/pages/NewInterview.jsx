import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { extractTextFromPDF } from '../utils/pdfParser';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Loading } from '../components/Loading';
import { Upload, FileText, Sparkles, ArrowLeft } from 'lucide-react';

export const NewInterview = ({ onBack, onInterviewCreated }) => {
  const { user } = useAuth();
  const [jobTitle, setJobTitle] = useState('');
  const [cvFile, setCvFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type === 'application/pdf') {
        setCvFile(file);
        setError('');
      } else {
        setError('Please upload a PDF file');
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type === 'application/pdf') {
        setCvFile(file);
        setError('');
      } else {
        setError('Please upload a PDF file');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!jobTitle || !cvFile) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const fileName = `${user.id}/${Date.now()}-${cvFile.name}`;
      const { error: uploadError } = await supabase.storage
        .from('cvs')
        .upload(fileName, cvFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('cvs')
        .getPublicUrl(fileName);

      const cvText = await extractTextFromPDF(cvFile);

      const { data: interview, error: insertError } = await supabase
        .from('interviews')
        .insert({
          user_id: user.id,
          title: jobTitle,
          cv_url: publicUrl,
          status: 'pending',
        })
        .select()
        .single();

      if (insertError) throw insertError;

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-questions`;
      const headers = {
        'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      };

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          cvText,
          jobTitle,
          questionCount: 5,
        }),
      });

      if (!response.ok) throw new Error('Failed to generate questions');

      const { questions } = await response.json();

      const questionsToInsert = questions.map((q, index) => ({
        interview_id: interview.id,
        question_text: q.question_text,
        question_type: q.question_type,
        difficulty: q.difficulty,
        order_index: index,
      }));

      const { error: questionsError } = await supabase
        .from('questions')
        .insert(questionsToInsert);

      if (questionsError) throw questionsError;

      await supabase
        .from('interviews')
        .update({ status: 'in_progress' })
        .eq('id', interview.id);

      onInterviewCreated(interview.id);
    } catch (err) {
      console.error('Error creating interview:', err);
      setError(err.message || 'Failed to create interview. Please try again.');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <Loading size="lg" />
          <p className="mt-6 text-xl font-semibold text-gray-700">Analyzing your CV...</p>
          <p className="text-gray-600 mt-2">Generating personalized interview questions</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-4">
      <div className="max-w-3xl mx-auto py-8">
        <Button variant="outline" onClick={onBack} className="mb-6 flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Button>

        <Card className="p-8">
          <div className="text-center mb-8">
            <div className="inline-block p-3 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl mb-4">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New Interview</h1>
            <p className="text-gray-600">Upload your CV and let AI generate personalized questions</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}

            <Input
              label="Job Title / Position"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="e.g., Senior Software Engineer"
              required
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload Your CV (PDF)
              </label>
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-300 ${
                  dragActive
                    ? 'border-blue-500 bg-blue-50'
                    : cvFile
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-300 hover:border-blue-400'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                  id="cv-upload"
                />
                <label htmlFor="cv-upload" className="cursor-pointer">
                  {cvFile ? (
                    <div className="animate-fade-in">
                      <FileText className="w-16 h-16 text-green-600 mx-auto mb-4" />
                      <p className="text-green-700 font-semibold">{cvFile.name}</p>
                      <p className="text-sm text-gray-600 mt-2">Click to change</p>
                    </div>
                  ) : (
                    <div>
                      <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-700 font-semibold">
                        Drag and drop your CV here, or click to browse
                      </p>
                      <p className="text-sm text-gray-500 mt-2">PDF files only</p>
                    </div>
                  )}
                </label>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full flex items-center justify-center gap-2"
              disabled={loading || !jobTitle || !cvFile}
            >
              <Sparkles className="w-5 h-5" />
              Generate Interview Questions
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};
