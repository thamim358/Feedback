import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentPage: 0,
  answers: {},
  survey: null,
  surveyPages: [],
  responseId: null,
  restaurantId: null,
  receipt: null,
  language: 'en',
  isLoading: false,
  error: null,
  validationCode: null,
};

const surveySlice = createSlice({
  name: 'survey',
  initialState,
  reducers: {
    setSurvey: (state, action) => {
      state.survey = action.payload.survey;
      state.surveyPages = action.payload.pages;
    },
    setReceipt: (state, action) => {
      state.receipt = action.payload.receipt;
      state.restaurantId = action.payload.restaurantId;
    },
    setResponseId: (state, action) => {
      state.responseId = action.payload;
    },
    setAnswer: (state, action) => {
      const { questionId, value } = action.payload;
      state.answers[questionId] = value;
    },
    nextPage: (state) => {
      if (state.currentPage < state.surveyPages.length - 1) {
        state.currentPage += 1;
      }
    },
    previousPage: (state) => {
      if (state.currentPage > 0) {
        state.currentPage -= 1;
      }
    },
    setLanguage: (state, action) => {
      state.language = action.payload;
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    setValidationCode: (state, action) => {
      state.validationCode = action.payload;
    },
    resetSurvey: () => initialState,
  },
});

export const {
  setSurvey,
  setReceipt,
  setResponseId,
  setAnswer,
  nextPage,
  previousPage,
  setLanguage,
  setLoading,
  setError,
  setValidationCode,
  resetSurvey,
} = surveySlice.actions;

export default surveySlice.reducer;

// Selectors
export const selectCurrentPage = (state) => state.survey.currentPage;
export const selectAnswers = (state) => state.survey.answers;
export const selectAnswer = (questionId) => (state) => state.survey.answers[questionId];
export const selectSurvey = (state) => state.survey.survey;
export const selectSurveyPages = (state) => state.survey.surveyPages;
export const selectCurrentPageData = (state) => {
  const pages = state.survey.surveyPages;
  const currentPage = state.survey.currentPage;
  return pages[currentPage] || null;
};
export const selectResponseId = (state) => state.survey.responseId;
export const selectLanguage = (state) => state.survey.language;
export const selectValidationCode = (state) => state.survey.validationCode;
