import { getLocalizedText } from '../../utils/surveyLogic';
import { useTranslation } from 'react-i18next';

export default function TextArea({ question, value, onChange }) {
  const { i18n } = useTranslation();

  const handleChange = (e) => {
    onChange(question.id, e.target.value);
  };

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">
        {getLocalizedText(question.text, i18n.language)}
        {question.required && <span className="text-red-500 ml-1">*</span>}
      </h3>

      <textarea
        value={value || ''}
        onChange={handleChange}
        rows={5}
        className="input-field resize-none"
        placeholder={i18n.language === 'ar' ? 'اكتب إجابتك هنا...' : 'Type your answer here...'}
      />
    </div>
  );
}
