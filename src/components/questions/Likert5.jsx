import { getLocalizedText } from '../../utils/surveyLogic';
import { useTranslation } from 'react-i18next';

const likertOptions = [
  { value: 5, label: { en: 'Highly Satisfied', ar: 'راضٍ جداً' } },
  { value: 4, label: { en: 'Satisfied', ar: 'راضٍ' } },
  { value: 3, label: { en: 'Neither Satisfied nor Dissatisfied', ar: 'محايد' } },
  { value: 2, label: { en: 'Dissatisfied', ar: 'غير راضٍ' } },
  { value: 1, label: { en: 'Highly Dissatisfied', ar: 'غير راضٍ جداً' } },
];

export default function Likert5({ question, value, onChange }) {
  const { i18n } = useTranslation();

  const handleSelect = (rating) => {
    onChange(question.id, rating);
  };

  // Use custom options if provided, otherwise use default
  const options = question.options || likertOptions;

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-gray-800 mb-6">
        {getLocalizedText(question.text, i18n.language)}
        {question.required && <span className="text-red-500 ml-1">*</span>}
      </h3>

      <div className="space-y-2">
        {options.map((option) => (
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
              <div className="flex items-center space-x-2">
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
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
