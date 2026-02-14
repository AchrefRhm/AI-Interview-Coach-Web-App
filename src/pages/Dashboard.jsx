import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Loading } from '../components/Loading';
import {
  Plus,
  TrendingUp,
  Award,
  Clock,
  BarChart3,
  LogOut,
  FileText,
  CheckCircle,
  PlayCircle,
} from 'lucide-react';

export const Dashboard = ({ onNewInterview, onViewInterview }) => {
  const { user, signOut } = useAuth();
  const [interviews, setInterviews] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, avgScore: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInterviews();
  }, []);

  const loadInterviews = async () => {
    try {
      const { data, error } = await supabase
        .from('interviews')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setInterviews(data || []);

      const completed = data?.filter((i) => i.status === 'completed') || [];
      const avgScore = completed.length > 0
        ? Math.round(completed.reduce((sum, i) => sum + i.overall_score, 0) / completed.length)
        : 0;

      setStats({
        total: data?.length || 0,
        completed: completed.length,
        avgScore,
      });
    } catch (error) {
      console.error('Error loading interviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { text: 'Pending', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      in_progress: { text: 'In Progress', color: 'bg-blue-100 text-blue-800', icon: PlayCircle },
      completed: { text: 'Completed', color: 'bg-green-100 text-green-800', icon: CheckCircle },
    };

    const badge = badges[status] || badges.pending;
    const Icon = badge.icon;

    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${badge.color}`}>
        <Icon className="w-3 h-3" />
        {badge.text}
      </span>
    );
  };

  const handleSignOut = async () => {
    await signOut();
  };

  if (loading) {
    return <Loading fullScreen />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <nav className="bg-white shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
              AI Interview Coach
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-600 hidden sm:block">{user?.email}</span>
            <Button variant="outline" onClick={handleSignOut} className="flex items-center gap-2">
              <LogOut className="w-4 h-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
            <p className="text-gray-600 mt-1">Track your interview practice progress</p>
          </div>
          <Button onClick={onNewInterview} className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            New Interview
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-l-4 border-blue-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Interviews</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <FileText className="w-8 h-8 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card className="border-l-4 border-green-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Completed</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.completed}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="border-l-4 border-purple-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Average Score</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.avgScore}%</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <Award className="w-8 h-8 text-purple-600" />
              </div>
            </div>
          </Card>
        </div>

        <Card>
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-blue-600" />
            Interview History
          </h3>

          {interviews.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 text-lg">No interviews yet</p>
              <p className="text-gray-500 mt-2">Start your first interview practice session</p>
              <Button onClick={onNewInterview} className="mt-6 flex items-center gap-2 mx-auto">
                <Plus className="w-5 h-5" />
                Create Interview
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {interviews.map((interview) => (
                <div
                  key={interview.id}
                  className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-md transition-all duration-300 cursor-pointer"
                  onClick={() => onViewInterview(interview.id)}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex-1">
                      <h4 className="text-lg font-semibold text-gray-900">{interview.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">
                        {new Date(interview.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      {interview.status === 'completed' && (
                        <div className="text-center">
                          <p className="text-2xl font-bold text-blue-600">{interview.overall_score}%</p>
                          <p className="text-xs text-gray-600">Score</p>
                        </div>
                      )}
                      {getStatusBadge(interview.status)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-gray-600">
          <p className="font-medium">
            Created by <span className="text-blue-600 font-bold">Achref Rhouma</span>
          </p>
          <p className="text-sm mt-2">MIT License - Open Source</p>
        </div>
      </footer>
    </div>
  );
};
