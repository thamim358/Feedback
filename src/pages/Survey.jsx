import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  selectCurrentPageData,
  selectAnswers,
  selectCurrentPage,
  selectSurveyPages,
  selectResponseId,
  setAnswer,
  nextPage,
  previousPage,
} from '../store/surveySlice';
import { saveAnswer } from '../lib/supabase';
import { filterQuestionsByConditions, validatePageAnswers, calculateProgress } from '../utils/surveyLogic';

// Question components
import SingleChoice from '../components/questions/SingleChoice';
import Likert5 from '../components/questions/Likert5';
import TextArea from '../components/questions/TextArea';
import YesNo from '../components/questions/YesNo';

export default function Survey() {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const currentPageData = useSelector(selectCurrentPageData);
  const answers = useSelector(selectAnswers);
  const currentPage = useSelector(selectCurrentPage);
  const surveyPages = useSelector(selectSurveyPages);
  const responseId = useSelector(selectResponseId);

  const [canProceed, setCanProceed] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    // Redirect if no active survey
    if (!currentPageData || !responseId) {
      navigate('/');
      return;
    }

    // Check if all required questions are answered
    const questions = currentPageData.content?.questions || [];
    const visibleQuestions = filterQuestionsByConditions(questions, answers);
    const allAnswered = validatePageAnswers(visibleQuestions, answers);
    setCanProceed(allAnswered);
  }, [currentPageData, answers, responseId, navigate]);

  const handleAnswerChange = (questionId, value) => {
    dispatch(setAnswer({ questionId, value }));
  };

  const handleNext = async () => {
    if (!canProceed || isSaving) return;

    setIsSaving(true);

    try {
      // Save answers for current page
      const questions = currentPageData.content?.questions || [];
      const visibleQuestions = filterQuestionsByConditions(questions, answers);

      for (const question of visibleQuestions) {
        const answer = answers[question.id];
        if (answer !== undefined && answer !== null) {
          await saveAnswer(responseId, question.id, answer);
        }
      }

      // Check if last page
      if (currentPage >= surveyPages.length - 1) {
        navigate('/thank-you');
      } else {
        dispatch(nextPage());
        window.scrollTo(0, 0);
      }
    } catch (error) {
      console.error('Error saving answers:', error);
      alert(t('error'));
    } finally {
      setIsSaving(false);
    }
  };

  const handlePrevious = () => {
    if (currentPage > 0) {
      dispatch(previousPage());
      window.scrollTo(0, 0);
    }
  };

  const renderQuestion = (question) => {
    const value = answers[question.id];

    switch (question.type) {
      case 'single_choice':
        return (
          <SingleChoice
            key={question.id}
            question={question}
            value={value}
            onChange={handleAnswerChange}
          />
        );
      case 'likert_5':
        return (
          <Likert5
            key={question.id}
            question={question}
            value={value}
            onChange={handleAnswerChange}
          />
        );
      case 'text':
        return (
          <TextArea
            key={question.id}
            question={question}
            value={value}
            onChange={handleAnswerChange}
          />
        );
      case 'yes_no':
        return (
          <YesNo
            key={question.id}
            question={question}
            value={value}
            onChange={handleAnswerChange}
          />
        );
      default:
        return null;
    }
  };

  if (!currentPageData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">{t('loading')}</div>
      </div>
    );
  }

  const questions = currentPageData.content?.questions || [];
  const visibleQuestions = filterQuestionsByConditions(questions, answers);
  const progress = calculateProgress(currentPage, surveyPages.length);

  return (
    <div className="min-h-screen py-8 px-4" dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-2 bg-gray-200 z-50">
        <div
          className="h-full bg-gradient-to-r from-[#FF671F] to-[#FF8C42] transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="max-w-3xl mx-auto pt-4 sm:pt-8">
        {/* Logo */}
        <div className="text-center mb-4 sm:mb-8">
          <div className="inline-block bg-gradient-to-r from-[#d4af37] to-[#e6c35a] text-white text-lg sm:text-2xl font-bold px-4 sm:px-6 py-2 sm:py-3 rounded-full shadow-lg">
            FBH GROUP
          </div>
        </div>

        {/* Questions Card */}
        <div className="glass-card p-4 sm:p-8 mb-20 sm:mb-24 animate-fade-in">
          <div className="space-y-4 sm:space-y-8">
            {visibleQuestions.map((question) => (
              <div key={question.id} className="border-b border-gray-200 pb-4 sm:pb-8 last:border-b-0 last:pb-0">
                {renderQuestion(question)}
              </div>
            ))}
          </div>

          {/* Navigation Buttons (Mobile) */}
          <div className="mt-4 sm:mt-8 flex justify-between items-center">
            {currentPage > 0 ? (
              <button
                onClick={handlePrevious}
                className="text-[#d4af37] hover:text-[#e6c35a] font-semibold flex items-center space-x-2 text-sm sm:text-base"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                <span>{t('back')}</span>
              </button>
            ) : (
              <div />
            )}

            <div className="text-xs sm:text-sm text-gray-500">
              {currentPage + 1} / {surveyPages.length}
            </div>
          </div>
        </div>

        {/* Fixed Next Button */}
        <button
          onClick={handleNext}
          disabled={!canProceed || isSaving}
          className={`btn-next ${!canProceed || isSaving ? 'opacity-50 cursor-not-allowed' : ''}`}
          style={i18n.language === 'ar' ? { left: '2rem', right: 'auto' } : {}}
        >
          {isSaving ? (
            <svg className="animate-spin h-6 w-6" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          ) : (
            <span>→</span>
          )}
        </button>

        {/* Language Toggle */}
        <div className="fixed top-2 sm:top-4 right-2 sm:right-4 z-40">
          <button
            onClick={() => i18n.changeLanguage(i18n.language === 'en' ? 'ar' : 'en')}
            className="glass-card px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-[#d4af37] hover:text-[#e6c35a]"
          >
            {i18n.language === 'en' ? 'العربية' : 'English'}
          </button>
        </div>
      </div>
    </div>
  );
}
