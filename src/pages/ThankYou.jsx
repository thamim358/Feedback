import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { selectResponseId, selectValidationCode, setValidationCode, resetSurvey } from '../store/surveySlice';
import { generateValidationCode, finishResponse } from '../lib/supabase';

export default function ThankYou() {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const responseId = useSelector(selectResponseId);
  const validationCode = useSelector(selectValidationCode);

  const [isGenerating, setIsGenerating] = useState(false);
  const [email, setEmail] = useState('');
  const [emailConsent, setEmailConsent] = useState(false);
  const [showCode, setShowCode] = useState(false);

  useEffect(() => {
    if (!responseId) {
      navigate('/');
      return;
    }

    if (!validationCode && !isGenerating) {
      generateCode();
    }
  }, [responseId, validationCode]);

  useEffect(() => {
    // Animated code reveal
    if (validationCode && !showCode) {
      setTimeout(() => setShowCode(true), 300);
    }
  }, [validationCode]);

  const generateCode = async () => {
    setIsGenerating(true);
    try {
      const result = await generateValidationCode(responseId);
      if (result && result.code) {
        dispatch(setValidationCode(result.code));
        // Update response with code hash
        await finishResponse(responseId, result.data.code_hash);
      }
    } catch (error) {
      console.error('Error generating validation code:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStartNew = () => {
    dispatch(resetSurvey());
    navigate('/');
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    // Here you would implement email sending logic
    alert(t('thankYou.emailSent', 'Receipt sent to your email!'));
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden" dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Animated Background Celebration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-3 h-3 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`,
              animationDuration: `${3 + Math.random() * 2}s`,
              background: ['#d4af37', '#e6c35a', '#f0d77e', '#f5e09d'][Math.floor(Math.random() * 4)]
            }}
          />
        ))}
      </div>

      <div className="relative z-10 w-full max-w-3xl">
        {/* Main Success Card */}
        <div className="glass-card p-5 sm:p-10 md:p-14 text-center animate-fade-in">
          {/* Success Animation */}
          <div className="mb-4 sm:mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 sm:w-32 sm:h-32 rounded-full hero-gradient shadow-2xl animate-float">
              <svg className="w-10 h-10 sm:w-16 sm:h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>

          {/* Thank You Message */}
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold bg-gradient-to-r from-[#d4af37] via-[#e6c35a] to-[#f0d77e] bg-clip-text text-transparent mb-2 sm:mb-4">
            {t('thankYou.title')}
          </h1>
          <p className="text-base sm:text-2xl text-gray-600 font-medium mb-6 sm:mb-12">
            {t('thankYou.message')}
          </p>

          {/* Validation Code Section */}
          {isGenerating ? (
            <div className="mb-6 sm:mb-12">
              <div className="spinner inline-block"></div>
              <p className="mt-3 sm:mt-6 text-gray-600 text-sm sm:text-lg">{t('loading')}</p>
            </div>
          ) : showCode && validationCode ? (
            <div className="mb-6 sm:mb-12 animate-slide-in">
              <p className="text-lg sm:text-2xl font-bold text-gray-800 mb-3 sm:mb-6">
                {t('thankYou.validationCode')}
              </p>
              
              {/* Premium Code Display */}
              <div className="relative inline-block">
                <div className="absolute inset-0 hero-gradient blur-2xl opacity-40 animate-pulse"></div>
                <div className="relative hero-gradient p-1 rounded-2xl sm:rounded-3xl shadow-2xl">
                  <div className="bg-white rounded-2xl sm:rounded-3xl px-6 sm:px-12 py-5 sm:py-10">
                    <div className="text-4xl sm:text-7xl md:text-8xl font-mono font-black tracking-widest bg-gradient-to-r from-[#d4af37] via-[#e6c35a] to-[#f0d77e] bg-clip-text text-transparent">
                      {validationCode.split('').map((char, i) => (
                        <span 
                          key={i}
                          className="inline-block animate-fade-in"
                          style={{ animationDelay: `${i * 0.1}s` }}
                        >
                          {char}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {/* Redemption Instructions */}
          <div className="bg-gradient-to-br from-[#faf8f0] to-[#f5f0e0] border-2 border-[#d4af37]/30 rounded-2xl sm:rounded-3xl p-4 sm:p-8 mb-6 sm:mb-10 animate-fade-in">
            <div className="flex items-start gap-3 sm:gap-4 text-left">
              <div className="shrink-0 w-8 h-8 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-[#d4af37] to-[#e6c35a] flex items-center justify-center text-white shadow-lg">
                <svg className="w-4 h-4 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="text-base sm:text-xl font-bold text-gray-800 mb-1 sm:mb-2">
                  {t('thankYou.redemption')}
                </h3>
                <p className="text-gray-600 text-sm sm:text-lg">
                  {t('thankYou.expiresIn')}
                </p>
              </div>
            </div>
          </div>

          {/* Email Receipt Section */}
          <div className="mb-6 sm:mb-10 space-y-3 sm:space-y-4">
            <label className="flex items-center justify-center gap-2 sm:gap-3 cursor-pointer group">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={emailConsent}
                  onChange={(e) => setEmailConsent(e.target.checked)}
                  className="w-5 h-5 sm:w-6 sm:h-6 appearance-none border-2 border-gray-300 rounded-lg checked:bg-gradient-to-r checked:from-[#d4af37] checked:to-[#e6c35a] checked:border-transparent transition-all cursor-pointer"
                />
                {emailConsent && (
                  <svg className="absolute inset-0 w-5 h-5 sm:w-6 sm:h-6 text-white pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <span className="text-sm sm:text-lg text-gray-700 font-medium group-hover:text-[#d4af37] transition-colors">
                {i18n.language === 'ar'
                  ? 'أرسل رمز التحقق إلى بريدي الإلكتروني'
                  : 'Email me this validation code'}
              </span>
            </label>

            {emailConsent && (
              <form onSubmit={handleEmailSubmit} className="flex gap-2 sm:gap-3 max-w-md mx-auto animate-slide-in">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={i18n.language === 'ar' ? 'بريدك الإلكتروني' : 'your.email@example.com'}
                  className="input-field flex-1 text-sm sm:text-lg"
                  required
                />
                <button 
                  type="submit" 
                  className="px-4 sm:px-8 py-2 sm:py-4 rounded-xl sm:rounded-2xl font-bold text-white shadow-lg transition-all duration-300 hover:scale-105"
                  style={{ 
                    background: 'linear-gradient(135deg, #d4af37, #e6c35a)',
                    boxShadow: '0 4px 20px rgba(212, 175, 55, 0.4)'
                  }}
                >
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </button>
              </form>
            )}
          </div>

          {/* Start New Survey Button */}
          <button
            onClick={handleStartNew}
            className="btn-primary text-base sm:text-xl px-6 sm:px-12 py-3 sm:py-5 flex items-center justify-center mx-auto gap-2 sm:gap-3"
          >
            <svg className="w-5 h-5 sm:w-7 sm:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>{t('thankYou.newSurvey')}</span>
          </button>
        </div>

        {/* Footer Badges */}
        <div className="mt-4 sm:mt-8 flex flex-wrap justify-center gap-4 sm:gap-8 text-xs sm:text-sm text-gray-500 animate-fade-in px-4">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <svg className="w-4 h-4 sm:w-6 sm:h-6 text-[#d4af37]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="font-semibold">Survey Complete</span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <svg className="w-4 h-4 sm:w-6 sm:h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span className="font-semibold">Code Generated</span>
          </div>
        </div>
      </div>
    </div>
  );
}
