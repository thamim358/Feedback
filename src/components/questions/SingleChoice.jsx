import { getLocalizedText } from '../../utils/surveyLogic';
import { useTranslation } from 'react-i18next';

export default function SingleChoice({ question, value, onChange }) {
  const { i18n } = useTranslation();

  const handleSelect = (optionValue) => {
    onChange(question.id, optionValue);
  };

  return (
    <div className="space-y-3">
      <h3 className="text-xl font-semibold text-gray-800 mb-6">
        {getLocalizedText(question.text, i18n.language)}
        {question.required && <span className="text-red-500 ml-1">*</span>}
      </h3>

      <div className="space-y-3">
        {question.options?.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => handleSelect(option.value)}
            className={`btn-option ${
              value === option.value ? 'btn-option-selected' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-lg">
                {getLocalizedText(option.label, i18n.language)}
              </span>
              {value === option.value && (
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
        ))}
      </div>
    </div>
  );
}
