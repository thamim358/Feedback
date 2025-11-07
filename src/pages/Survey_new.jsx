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
import { filterQuestionsByConditions, validatePageAnswers, calculateProgress, getLocalizedText } from '../utils/surveyLogic';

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

      // Check if this is the last page
      if (currentPage >= surveyPages.length - 1) {
        navigate('/thank-you');
      } else {
        dispatch(nextPage());
      }
    } catch (error) {
      console.error('Error saving answers:', error);
      alert(t('survey.errors.saveFailed'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleBack = () => {
    if (currentPage > 0) {
      dispatch(previousPage());
    }
  };

  const handleAnswerChange = (questionId, value) => {
    dispatch(setAnswer({ questionId, value }));
  };

  const renderQuestion = (question) => {
    const questionText = getLocalizedText(question.question_text, i18n.language);
    const value = answers[question.id];

    switch (question.question_type) {
      case 'single_choice':
        return (
          <SingleChoice
            key={question.id}
            question={questionText}
            options={question.options || []}
            value={value}
            onChange={(val) => handleAnswerChange(question.id, val)}
            required={question.required}
            language={i18n.language}
          />
        );

      case 'likert_5':
        return (
          <Likert5
            key={question.id}
            question={questionText}
            value={value}
            onChange={(val) => handleAnswerChange(question.id, val)}
            required={question.required}
          />
        );

      case 'text':
        return (
          <TextArea
            key={question.id}
            question={questionText}
            value={value || ''}
            onChange={(val) => handleAnswerChange(question.id, val)}
            required={question.required}
          />
        );

      case 'yes_no':
        return (
          <YesNo
            key={question.id}
            question={questionText}
            value={value}
            onChange={(val) => handleAnswerChange(question.id, val)}
            required={question.required}
          />
        );

      default:
        return null;
    }
  };

  if (!currentPageData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  const questions = currentPageData.content?.questions || [];
  const visibleQuestions = filterQuestionsByConditions(questions, answers);
  const progress = calculateProgress(currentPage, surveyPages.length);
  const pageTitle = getLocalizedText(currentPageData.page_title, i18n.language);

  return (
    <div className="min-h-screen relative overflow-hidden" dir={i18n.dir()}>
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-gradient-to-br from-orange-200/20 to-pink-200/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-gradient-to-br from-orange-300/20 to-yellow-200/20 rounded-full blur-3xl animate-float" style={{animationDelay: '2s'}}></div>
      </div>

      {/* Progress Bar - Fixed Top */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full hero-gradient flex items-center justify-center text-white font-bold text-lg shadow-lg">
                {currentPage + 1}
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">{t('survey.progress')}</p>
                <p className="text-lg font-bold text-gray-800">{Math.round(progress)}%</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">{t('survey.pageIndicator', { current: currentPage + 1, total: surveyPages.length })}</p>
            </div>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
            <div 
              className="progress-bar rounded-full"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 pt-32 pb-32 px-4">
        <div className="max-w-3xl mx-auto">
          {/* Page Title Card */}
          <div className="glass-card p-8 mb-8 animate-fade-in text-center">
            <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-orange-500 via-orange-600 to-orange-700 bg-clip-text text-transparent mb-3">
              {pageTitle}
            </h1>
            {currentPageData.content?.description && (
              <p className="text-lg text-gray-600 mt-4">
                {getLocalizedText(currentPageData.content.description, i18n.language)}
              </p>
            )}
          </div>

          {/* Questions */}
          <div className="space-y-6">
            {visibleQuestions.map((question, index) => (
              <div 
                key={question.id} 
                className="glass-card p-8 animate-slide-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Question Number Badge */}
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold shadow-lg">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    {renderQuestion(question)}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Navigation Buttons */}
          <div className="mt-12 flex items-center justify-between gap-4">
            {currentPage > 0 && (
              <button
                onClick={handleBack}
                className="group flex items-center gap-2 px-8 py-4 rounded-2xl bg-white border-2 border-gray-200 hover:border-orange-500 transition-all duration-300 font-semibold shadow-md hover:shadow-xl"
              >
                <svg className="w-6 h-6 text-gray-600 group-hover:text-orange-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                <span className="text-gray-700 group-hover:text-orange-600">{t('survey.back')}</span>
              </button>
            )}

            <div className={currentPage === 0 ? 'ml-auto' : ''}>
              <button
                onClick={handleNext}
                disabled={!canProceed || isSaving}
                className="btn-primary px-10 py-5 text-lg flex items-center gap-3 shadow-2xl"
              >
                {isSaving ? (
                  <>
                    <span className="spinner"></span>
                    <span>{t('survey.saving')}</span>
                  </>
                ) : (
                  <>
                    <span>{currentPage >= surveyPages.length - 1 ? t('survey.finish') : t('survey.next')}</span>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Helper Text */}
          {!canProceed && (
            <div className="mt-6 text-center">
              <p className="text-sm text-orange-600 font-medium flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {t('survey.answerRequired')}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
