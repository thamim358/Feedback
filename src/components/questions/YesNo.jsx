import { getLocalizedText } from '../../utils/surveyLogic';
import { useTranslation } from 'react-i18next';

export default function YesNo({ question, value, onChange }) {
  const { i18n } = useTranslation();

  const handleSelect = (answer) => {
    onChange(question.id, answer);
  };

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-gray-800 mb-6">
        {getLocalizedText(question.text, i18n.language)}
        {question.required && <span className="text-red-500 ml-1">*</span>}
      </h3>

      <div className="grid grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => handleSelect('yes')}
          className={`btn-option ${
            value === 'yes' ? 'btn-option-selected' : ''
          }`}
        >
          <div className="flex items-center justify-center space-x-2">
            <span className="text-xl font-semibold">
              {i18n.language === 'ar' ? 'نعم' : 'Yes'}
            </span>
            {value === 'yes' && (
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            )}
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleSelect('no')}
          className={`btn-option ${
            value === 'no' ? 'btn-option-selected' : ''
          }`}
        >
          <div className="flex items-center justify-center space-x-2">
            <span className="text-xl font-semibold">
              {i18n.language === 'ar' ? 'لا' : 'No'}
            </span>
            {value === 'no' && (
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            )}
          </div>
        </button>
      </div>
    </div>
  );
}
