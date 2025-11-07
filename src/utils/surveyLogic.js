/**
 * Evaluates branching logic for conditional questions
 * @param {Object} condition - The showIf condition from question definition
 * @param {Object} answers - All current answers
 * @returns {boolean} - Whether the question should be shown
 */
export const evaluateCondition = (condition, answers) => {
  if (!condition) return true;

  const { qid, operator, value } = condition;
  const answer = answers[qid];

  if (answer === undefined || answer === null) return false;

  switch (operator) {
    case 'eq':
      return answer === value;
    case 'ne':
      return answer !== value;
    case 'gt':
      return answer > value;
    case 'gte':
      return answer >= value;
    case 'lt':
      return answer < value;
    case 'lte':
      return answer <= value;
    case 'in':
      return Array.isArray(value) && value.includes(answer);
    case 'notIn':
      return Array.isArray(value) && !value.includes(answer);
    case 'contains':
      return Array.isArray(answer) && answer.includes(value);
    default:
      return true;
  }
};

/**
 * Filters questions based on branching logic
 * @param {Array} questions - Array of question objects
 * @param {Object} answers - Current answers
 * @returns {Array} - Filtered questions that should be displayed
 */
export const filterQuestionsByConditions = (questions, answers) => {
  if (!questions) return [];

  return questions.filter((question) => {
    if (!question.showIf) return true;
    return evaluateCondition(question.showIf, answers);
  });
};

/**
 * Gets the text for a question/option in the current language
 * @param {Object|String} textObj - Text object with language keys or plain string
 * @param {String} language - Current language code
 * @returns {String} - Localized text
 */
export const getLocalizedText = (textObj, language = 'en') => {
  if (typeof textObj === 'string') return textObj;
  if (typeof textObj === 'object') {
    return textObj[language] || textObj.en || '';
  }
  return '';
};

/**
 * Validates receipt date is within 14 days
 * @param {String} dateString - Date in format YYYY-MM-DD or DD/MM/YYYY
 * @returns {Boolean} - Whether date is valid
 */
export const validateReceiptDate = (dateString) => {
  try {
    // Parse date (handle both formats)
    let date;
    if (dateString.includes('/')) {
      const [day, month, year] = dateString.split('/');
      date = new Date(year, month - 1, day);
    } else {
      date = new Date(dateString);
    }

    const now = new Date();
    const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    return date >= fourteenDaysAgo && date <= now;
  } catch (error) {
    return false;
  }
};

/**
 * Formats time for display
 * @param {String} hour - Hour (01-12)
 * @param {String} minute - Minute (00-59)
 * @param {String} ampm - AM or PM
 * @returns {String} - Formatted time
 */
export const formatTime = (hour, minute, ampm) => {
  return `${hour}:${minute} ${ampm}`;
};

/**
 * Validates all required questions on a page are answered
 * @param {Array} questions - Questions on the page
 * @param {Object} answers - Current answers
 * @returns {Boolean} - Whether all required questions are answered
 */
export const validatePageAnswers = (questions, answers) => {
  const visibleQuestions = filterQuestionsByConditions(questions, answers);
  
  return visibleQuestions.every((question) => {
    if (!question.required) return true;
    const answer = answers[question.id];
    return answer !== undefined && answer !== null && answer !== '';
  });
};

/**
 * Calculates progress percentage
 * @param {Number} currentPage - Current page index
 * @param {Number} totalPages - Total number of pages
 * @returns {Number} - Progress percentage (0-100)
 */
export const calculateProgress = (currentPage, totalPages) => {
  if (totalPages === 0) return 0;
  return Math.round(((currentPage + 1) / totalPages) * 100);
};
