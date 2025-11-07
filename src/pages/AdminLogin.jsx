import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function AdminLogin() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simple static authentication
    if (username === 'admin' && password === 'admin') {
      // Store auth token in sessionStorage
      sessionStorage.setItem('adminAuth', 'true');
      sessionStorage.setItem('adminUser', username);
      
      // Navigate to admin dashboard
      setTimeout(() => {
        navigate('/admin/dashboard');
      }, 500);
    } else {
      setError('Invalid username or password');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-3 sm:p-4 md:p-6 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 sm:top-20 left-5 sm:left-10 w-48 h-48 sm:w-72 sm:h-72 bg-gradient-to-br from-[#d4af37]/30 to-[#e6c35a]/30 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-10 sm:bottom-20 right-5 sm:right-10 w-64 h-64 sm:w-96 sm:h-96 bg-gradient-to-br from-[#f0d77e]/20 to-[#e6c35a]/20 rounded-full blur-3xl animate-float" style={{animationDelay: '1s'}}></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo/Header Section */}
        <div className="text-center mb-4 sm:mb-8 animate-fade-in">
          <div className="inline-block mb-3 sm:mb-6 p-3 sm:p-5 md:p-6 rounded-xl sm:rounded-3xl hero-gradient shadow-2xl">
            <svg className="w-10 h-10 sm:w-16 sm:h-16 md:w-20 md:h-20 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold bg-gradient-to-r from-[#d4af37] via-[#e6c35a] to-[#f0d77e] bg-clip-text text-transparent mb-1 sm:mb-3">
Welcome          </h1>
          <p className="text-sm sm:text-lg md:text-xl text-gray-600 font-medium">Survey Management Portal</p>
        </div>

        {/* Login Card */}
        <div className="glass-card p-4 sm:p-6 md:p-8 lg:p-10 animate-slide-in">
          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-5 md:space-y-6">
            {/* Username */}
            <div className="group">
              <label className="flex text-xs sm:text-sm font-bold text-gray-700 mb-1.5 sm:mb-3 items-center gap-1.5 sm:gap-2">
                <svg className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-[#d4af37] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Username
              </label>
              <input
                type="text"
                className="input-field text-sm sm:text-base md:text-lg h-10 sm:h-12 md:h-14"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                required
                autoFocus
              />
            </div>

            {/* Password */}
            <div className="group">
              <label className="flex text-xs sm:text-sm font-bold text-gray-700 mb-1.5 sm:mb-3 items-center gap-1.5 sm:gap-2">
                <svg className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-[#d4af37] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                </svg>
                Password
              </label>
              <input
                type="password"
                className="input-field text-sm sm:text-base md:text-lg h-10 sm:h-12 md:h-14"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border-2 border-red-200 text-red-700 px-3 sm:px-4 md:px-5 py-2.5 sm:py-4 rounded-xl sm:rounded-2xl flex items-start gap-2 sm:gap-3 animate-fade-in">
                <svg className="w-4 h-4 sm:w-6 sm:h-6 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="font-medium text-xs sm:text-sm md:text-base">{error}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="btn-primary w-full flex items-center justify-center text-sm sm:text-base md:text-lg gap-2 sm:gap-3 mt-4 sm:mt-8 active:scale-95 h-10 sm:h-12 md:h-14"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="spinner"></span>
                  <span className="hidden sm:inline">Logging in...</span>
                  <span className="sm:hidden">Loading...</span>
                </>
              ) : (
                <>
                  <span>Login</span>
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Back to Survey Link */}
        <div className="mt-3 sm:mt-6 text-center">
          <button
            onClick={() => navigate('/')}
            className="text-gray-600 hover:text-orange-600 font-medium transition-colors flex items-center gap-1.5 sm:gap-2 mx-auto text-xs sm:text-base active:scale-95"
          >
            <svg className="w-3.5 h-3.5 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Survey
          </button>
        </div>
      </div>
    </div>
  );
}
