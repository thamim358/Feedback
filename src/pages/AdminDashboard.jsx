import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [responses, setResponses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedResponse, setSelectedResponse] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    today: 0,
    thisWeek: 0,
    avgRating: 0
  });
  const [filter, setFilter] = useState('all'); // all, today, week, month

  useEffect(() => {
    // Check authentication
    const isAuth = sessionStorage.getItem('adminAuth');
    if (!isAuth) {
      navigate('/admin');
      return;
    }

    fetchResponses();
  }, [navigate]);

  const fetchResponses = async () => {
    try {
      setIsLoading(true);
      
      // Fetch responses with related data (without the problematic join)
      const { data: responsesData, error: responsesError } = await supabase
        .from('responses')
        .select(`
          *,
          restaurant:restaurants(name, number),
          survey:surveys(title),
          answers(*),
          validation_code:validation_codes(code, redeemed_at)
        `)
        .order('created_at', { ascending: false });

      if (responsesError) throw responsesError;

      // Fetch all survey pages to get question text
      const { data: surveyPages, error: pagesError } = await supabase
        .from('survey_pages')
        .select('id, content');

      if (pagesError) throw pagesError;

      // Create a map of question ID (qid) to question data
      const questionMap = {};
      surveyPages?.forEach(page => {
        if (page.content?.questions) {
          page.content.questions.forEach(q => {
            questionMap[q.id] = q;
          });
        }
      });

      // Enhance answers with question text (using qid field)
      const enhancedData = responsesData?.map(response => ({
        ...response,
        answers: response.answers?.map(answer => ({
          ...answer,
          question: questionMap[answer.qid] // Use qid instead of question_id
        }))
      }));

      setResponses(enhancedData || []);
      calculateStats(enhancedData || []);
    } catch (err) {
      console.error('Error fetching responses:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateStats = (data) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const todayCount = data.filter(r => new Date(r.created_at) >= today).length;
    const weekCount = data.filter(r => new Date(r.created_at) >= weekAgo).length;

    // Calculate average rating from Likert questions
    let totalRating = 0;
    let ratingCount = 0;
    data.forEach(response => {
      response.answers?.forEach(answer => {
        if (typeof answer.answer_value === 'number' && answer.answer_value >= 1 && answer.answer_value <= 5) {
          totalRating += answer.answer_value;
          ratingCount++;
        }
      });
    });

    setStats({
      total: data.length,
      today: todayCount,
      thisWeek: weekCount,
      avgRating: ratingCount > 0 ? (totalRating / ratingCount).toFixed(1) : 0
    });
  };

  const handleLogout = () => {
    sessionStorage.removeItem('adminAuth');
    sessionStorage.removeItem('adminUser');
    navigate('/admin');
  };

  const getQuestionText = (question) => {
    if (!question) return 'Question not available';
    
    // If question has text property (localized)
    if (question.text) {
      return question.text.en || question.text.ar || 'Question';
    }
    
    // If question has question_text property
    if (question.question_text) {
      return question.question_text.en || question.question_text.ar || 'Question';
    }
    
    // If question is just a string
    if (typeof question === 'string') {
      return question;
    }
    
    return 'Question';
  };

  const getAnswerDisplay = (answer) => {
    // Handle new answer structure with value.answer
    const value = answer.value?.answer ?? answer.answer_value;
    
    if (typeof value === 'number') {
      // Likert scale
      const stars = '⭐'.repeat(value);
      const labels = ['', 'Highly Dissatisfied', 'Dissatisfied', 'Neutral', 'Satisfied', 'Highly Satisfied'];
      return `${stars} (${value}/5) - ${labels[value] || ''}`;
    }
    
    if (typeof value === 'string') {
      // Text or single choice - format it nicely
      return value.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }
    
    if (typeof value === 'boolean') {
      return value ? 'Yes' : 'No';
    }
    
    return value?.toString() || 'No answer';
  };

  const getFilteredResponses = () => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const monthAgo = new Date(today);
    monthAgo.setDate(monthAgo.getDate() - 30);

    switch (filter) {
      case 'today':
        return responses.filter(r => new Date(r.created_at) >= today);
      case 'week':
        return responses.filter(r => new Date(r.created_at) >= weekAgo);
      case 'month':
        return responses.filter(r => new Date(r.created_at) >= monthAgo);
      default:
        return responses;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredResponses = getFilteredResponses();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#faf8f0] to-white p-3 sm:p-4 md:p-6 lg:p-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-4 sm:mb-6 md:mb-8">
        <div className="glass-card p-4 sm:p-5 md:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 sm:gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-[#d4af37] via-[#e6c35a] to-[#f0d77e] bg-clip-text text-transparent mb-1 sm:mb-2">
              Admin Dashboard
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-600">Survey Response Management</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full md:w-auto flex items-center justify-center gap-2 px-4 sm:px-5 md:px-6 py-2.5 sm:py-3 bg-white border-2 border-gray-200 hover:border-[#d4af37] rounded-xl sm:rounded-2xl font-semibold text-sm sm:text-base transition-all shadow-md hover:shadow-lg active:scale-95"
          >
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span className="hidden sm:inline">Logout</span>
            <span className="sm:hidden">Exit</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="max-w-7xl mx-auto mb-4 sm:mb-6 md:mb-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
          {/* Total Responses */}
          <div className="glass-card p-3 sm:p-4 md:p-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-xl sm:rounded-2xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white shadow-lg flex-shrink-0">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div className="text-center sm:text-left">
                <p className="text-xs sm:text-sm text-gray-600 font-medium">Total</p>
                <p className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800">{stats.total}</p>
              </div>
            </div>
          </div>

          {/* Today */}
          <div className="glass-card p-3 sm:p-4 md:p-6 animate-fade-in" style={{animationDelay: '0.1s'}}>
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-xl sm:rounded-2xl bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white shadow-lg flex-shrink-0">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="text-center sm:text-left">
                <p className="text-xs sm:text-sm text-gray-600 font-medium">Today</p>
                <p className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800">{stats.today}</p>
              </div>
            </div>
          </div>

          {/* This Week */}
          <div className="glass-card p-3 sm:p-4 md:p-6 animate-fade-in" style={{animationDelay: '0.2s'}}>
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-xl sm:rounded-2xl bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white shadow-lg flex-shrink-0">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="text-center sm:text-left">
                <p className="text-xs sm:text-sm text-gray-600 font-medium">This Week</p>
                <p className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800">{stats.thisWeek}</p>
              </div>
            </div>
          </div>

          {/* Average Rating */}
          <div className="glass-card p-3 sm:p-4 md:p-6 animate-fade-in" style={{animationDelay: '0.3s'}}>
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#d4af37] to-[#e6c35a] flex items-center justify-center text-white shadow-lg flex-shrink-0">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              </div>
              <div className="text-center sm:text-left">
                <p className="text-xs sm:text-sm text-gray-600 font-medium">Avg Rating</p>
                <p className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800">{stats.avgRating}/5</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="max-w-7xl mx-auto mb-4 sm:mb-6">
        <div className="flex flex-wrap gap-2 sm:gap-3">
          {['all', 'today', 'week', 'month'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 sm:px-4 md:px-6 py-2 sm:py-2.5 md:py-3 rounded-xl sm:rounded-2xl font-semibold text-xs sm:text-sm md:text-base transition-all active:scale-95 ${
                filter === f
                  ? 'bg-gradient-to-r from-[#d4af37] to-[#e6c35a] text-white shadow-lg'
                  : 'bg-white border-2 border-gray-200 hover:border-[#d4af37] text-gray-700'
              }`}
            >
              <span className="hidden sm:inline">
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </span>
              <span className="sm:hidden">
                {f === 'all' ? 'All' : f === 'today' ? 'Today' : f === 'week' ? 'Week' : 'Month'}
              </span>
              <span className="ml-1 sm:ml-2 text-xs opacity-80">
                ({f === 'all' ? stats.total : f === 'today' ? stats.today : f === 'week' ? stats.thisWeek : responses.filter(r => new Date(r.created_at) >= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).length})
              </span>
            </button>
          ))}
          <button
            onClick={fetchResponses}
            className="ml-auto px-3 sm:px-4 md:px-6 py-2 sm:py-2.5 md:py-3 bg-white border-2 border-gray-200 hover:border-[#d4af37] rounded-xl sm:rounded-2xl font-semibold text-xs sm:text-sm md:text-base transition-all flex items-center gap-1 sm:gap-2 active:scale-95"
          >
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* Responses List */}
      <div className="max-w-7xl mx-auto">
        {error && (
          <div className="glass-card p-6 bg-red-50 border-2 border-red-200 mb-6">
            <p className="text-red-700 font-medium">Error: {error}</p>
          </div>
        )}

        {filteredResponses.length === 0 ? (
          <div className="glass-card p-8 sm:p-10 md:p-12 text-center">
            <svg className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 mx-auto text-gray-300 mb-3 sm:mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 font-medium">No responses found</p>
            <p className="text-xs sm:text-sm md:text-base text-gray-500 mt-2">Responses will appear here once customers complete surveys</p>
          </div>
        ) : (
          <div className="space-y-3 sm:space-y-4">
            {filteredResponses.map((response, index) => (
              <div
                key={response.id}
                className="glass-card p-4 sm:p-5 md:p-6 hover:shadow-xl transition-all cursor-pointer animate-fade-in"
                style={{animationDelay: `${index * 0.05}s`}}
                onClick={() => setSelectedResponse(selectedResponse?.id === response.id ? null : response)}
              >
                {/* Response Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-3 sm:mb-4">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-[#d4af37] to-[#e6c35a] flex items-center justify-center text-white font-bold text-sm sm:text-base md:text-lg shadow-lg flex-shrink-0">
                      #{responses.indexOf(response) + 1}
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base md:text-lg font-bold text-gray-800">
                        {response.restaurant?.name || 'Unknown Restaurant'}
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-600">
                        Restaurant #{response.restaurant?.number} • {response.language.toUpperCase()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-4">
                    <div className="text-left sm:text-right">
                      <p className="text-xs sm:text-sm text-gray-600">Submitted</p>
                      <p className="text-xs sm:text-sm font-semibold text-gray-800">{formatDate(response.created_at)}</p>
                    </div>
                    {response.validation_code?.[0] && (
                      <div className={`px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-xs sm:text-sm font-bold ${
                        response.validation_code[0].redeemed_at
                          ? 'bg-green-100 text-green-700'
                          : 'bg-[#faf8f0] text-[#d4af37]'
                      }`}>
                        {response.validation_code[0].redeemed_at ? '✓ Redeemed' : '🎫 Active'}
                      </div>
                    )}
                  </div>
                </div>

                {/* Receipt Info */}
                {response.receipt && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 mb-3 sm:mb-4 p-3 sm:p-4 bg-gray-50 rounded-lg sm:rounded-xl">
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span className="text-xs sm:text-sm text-gray-700">
                        <strong>Date:</strong> {response.receipt.date}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="text-xs sm:text-sm text-gray-700">
                        <strong>Time:</strong> {response.receipt.time}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="text-xs sm:text-sm text-gray-700">
                        <strong>Total:</strong> ${response.receipt.total}
                      </span>
                    </div>
                  </div>
                )}

                {/* Expandable Answers */}
                {selectedResponse?.id === response.id && (
                  <div className="mt-4 sm:mt-5 md:mt-6 space-y-3 sm:space-y-4 animate-fade-in">
                    <div className="border-t-2 border-gray-200 pt-3 sm:pt-4">
                      <h4 className="text-base sm:text-lg font-bold text-gray-800 mb-3 sm:mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 sm:w-6 sm:h-6 text-[#d4af37] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-sm sm:text-base md:text-lg">Survey Answers ({response.answers?.length || 0})</span>
                      </h4>
                      {response.answers && response.answers.length > 0 ? (
                        <div className="space-y-2 sm:space-y-3">
                          {response.answers.map((answer, idx) => (
                            <div key={answer.id} className="p-3 sm:p-4 bg-white rounded-lg sm:rounded-xl border-2 border-gray-100">
                              <p className="text-xs sm:text-sm font-semibold text-gray-700 mb-1.5 sm:mb-2">
                                Q{idx + 1}: {getQuestionText(answer.question)}
                              </p>
                              <p className="text-sm sm:text-base md:text-lg text-gray-900 font-medium break-words">
                                {getAnswerDisplay(answer)}
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs sm:text-sm text-gray-500 italic">No answers recorded</p>
                      )}
                    </div>

                    {/* Validation Code */}
                    {response.validation_code?.[0] && (
                      <div className="p-3 sm:p-4 bg-gradient-to-r from-[#faf8f0] to-[#f5f0e0] rounded-lg sm:rounded-xl border-2 border-[#d4af37]/30">
                        <p className="text-xs sm:text-sm font-semibold text-gray-700 mb-1.5 sm:mb-2">Validation Code:</p>
                        <p className="text-xl sm:text-2xl md:text-3xl font-mono font-bold text-[#d4af37] break-all">
                          {response.validation_code[0].code}
                        </p>
                        {response.validation_code[0].redeemed_at && (
                          <p className="text-xs sm:text-sm text-green-600 mt-1.5 sm:mt-2">
                            ✓ Redeemed on {formatDate(response.validation_code[0].redeemed_at)}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Expand/Collapse Button */}
                <button
                  className="mt-3 sm:mt-4 w-full py-2.5 sm:py-3 bg-gray-50 hover:bg-gray-100 active:bg-gray-200 rounded-lg sm:rounded-xl font-semibold text-xs sm:text-sm md:text-base text-gray-700 transition-colors flex items-center justify-center gap-1.5 sm:gap-2 active:scale-98"
                >
                  {selectedResponse?.id === response.id ? (
                    <>
                      <span>Hide Details</span>
                      <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                      </svg>
                    </>
                  ) : (
                    <>
                      <span>View Details</span>
                      <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
