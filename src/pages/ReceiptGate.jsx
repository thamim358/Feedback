import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { validateRestaurant, getActiveSurvey, createResponse } from '../lib/supabase';
import { setReceipt, setSurvey, setResponseId, setLoading, setError } from '../store/surveySlice';
import { validateReceiptDate, formatTime } from '../utils/surveyLogic';

export default function ReceiptGate() {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isLoading = useSelector((state) => state.survey.isLoading);
  const errorMessage = useSelector((state) => state.survey.error);

  const [formData, setFormData] = useState({
    restaurantNumber: '', // Default restaurant number from sample data
    date: '',
    hour: '',
    minute: '',
    ampm: 'PM',
    orderTotal: '',
  });

  const [errors, setErrors] = useState({});

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    // Validate all fields filled
    if (!formData.restaurantNumber) newErrors.restaurantNumber = t('receiptGate.fillAllFields');
    if (!formData.date) newErrors.date = t('receiptGate.fillAllFields');
    if (!formData.hour) newErrors.hour = t('receiptGate.fillAllFields');
    if (!formData.minute) newErrors.minute = t('receiptGate.fillAllFields');
    if (!formData.orderTotal) newErrors.orderTotal = t('receiptGate.fillAllFields');

    // Validate date within 14 days
    if (formData.date && !validateReceiptDate(formData.date)) {
      newErrors.date = t('receiptGate.invalidDate');
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    dispatch(setLoading(true));
    dispatch(setError(null));

    try {
      // Validate restaurant
      console.log('Validating restaurant:', formData.restaurantNumber);
      const restaurant = await validateRestaurant(formData.restaurantNumber);
      console.log('Restaurant data:', restaurant);
      
      if (!restaurant) {
        setErrors({ restaurantNumber: t('receiptGate.invalidRestaurant') });
        dispatch(setLoading(false));
        return;
      }

      // Get active survey for this brand
      console.log('Fetching survey for brand:', restaurant.brand_id);
      const survey = await getActiveSurvey(restaurant.brand_id);
      console.log('Survey data:', survey);
      
      if (!survey) {
        dispatch(setError('No active survey found'));
        dispatch(setLoading(false));
        return;
      }

      // Check if survey has pages
      if (!survey.survey_pages || survey.survey_pages.length === 0) {
        console.error('Survey has no pages!');
        dispatch(setError('Survey configuration error: No pages found'));
        dispatch(setLoading(false));
        return;
      }

      // Create response
      const receipt = {
        restaurantNumber: formData.restaurantNumber,
        date: formData.date,
        time: formatTime(formData.hour, formData.minute, formData.ampm),
        orderTotal: formData.orderTotal,
      };

      console.log('Creating response with receipt:', receipt);
      const response = await createResponse(
        survey.id,
        restaurant.id,
        receipt,
        i18n.language
      );
      console.log('Response created:', response);

      if (!response) {
        dispatch(setError('Failed to create response'));
        dispatch(setLoading(false));
        return;
      }

      // Store in Redux
      console.log('Storing data in Redux...');
      dispatch(setReceipt({ receipt, restaurantId: restaurant.id }));
      dispatch(setSurvey({ survey, pages: survey.survey_pages }));
      dispatch(setResponseId(response.id));
      dispatch(setLoading(false));

      // Navigate to survey
      console.log('Navigating to /survey...');
      navigate('/survey');
    } catch (error) {
      console.error('Error validating receipt:', error);
      dispatch(setError(error.message));
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="glass-card w-full max-w-2xl p-8 animate-fade-in">
        {/* Logo Area */}
        <div className="text-center mb-8">
          <div className="inline-block bg-gradient-to-r from-[#d4af37] to-[#e6c35a] text-white text-4xl font-bold px-8 py-4 rounded-full shadow-lg">
            FBH GROUP
          </div>
        </div>

        <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">
          {t('receiptGate.title')}
        </h1>
        <p className="text-center text-gray-600 mb-8">
          {t('receiptGate.subtitle')}
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Restaurant Number */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {t('receiptGate.restaurantNumber')}
            </label>
            <input
              type="text"
              name="restaurantNumber"
              value={formData.restaurantNumber}
              onChange={handleInputChange}
              className={`input-field ${errors.restaurantNumber ? 'border-red-500' : ''}`}
              placeholder="14994"
            />
            {errors.restaurantNumber && (
              <p className="text-red-500 text-sm mt-1">{errors.restaurantNumber}</p>
            )}
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {t('receiptGate.date')} <span className="text-gray-500 text-xs">(dd/mm/yyyy)</span>
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleInputChange}
              className={`input-field ${errors.date ? 'border-red-500' : ''}`}
            />
            {errors.date && (
              <p className="text-red-500 text-sm mt-1">{errors.date}</p>
            )}
          </div>

          {/* Time of Visit */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {t('receiptGate.timeOfVisit')}
            </label>
            <div className="grid grid-cols-3 gap-4">
              <select
                name="hour"
                value={formData.hour}
                onChange={handleInputChange}
                className={`input-field ${errors.hour ? 'border-red-500' : ''}`}
              >
                <option value="">{t('receiptGate.hour')}</option>
                {Array.from({ length: 12 }, (_, i) => {
                  const hour = String(i + 1).padStart(2, '0');
                  return (
                    <option key={hour} value={hour}>
                      {hour}
                    </option>
                  );
                })}
              </select>

              <select
                name="minute"
                value={formData.minute}
                onChange={handleInputChange}
                className={`input-field ${errors.minute ? 'border-red-500' : ''}`}
              >
                <option value="">{t('receiptGate.minute')}</option>
                {Array.from({ length: 60 }, (_, i) => {
                  const minute = String(i).padStart(2, '0');
                  return (
                    <option key={minute} value={minute}>
                      {minute}
                    </option>
                  );
                })}
              </select>

              <select
                name="ampm"
                value={formData.ampm}
                onChange={handleInputChange}
                className="input-field"
              >
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </select>
            </div>
          </div>

          {/* Order Total */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {t('receiptGate.orderTotal')}
            </label>
            <input
              type="text"
              name="orderTotal"
              value={formData.orderTotal}
              onChange={handleInputChange}
              className={`input-field ${errors.orderTotal ? 'border-red-500' : ''}`}
              placeholder="44"
            />
            {errors.orderTotal && (
              <p className="text-red-500 text-sm mt-1">{errors.orderTotal}</p>
            )}
          </div>

          {/* Disclaimer */}
          <div className="bg-[#faf8f0] border-l-4 border-[#d4af37] p-4 rounded">
            <p className="text-sm text-gray-700">
              {t('receiptGate.disclaimer')}
            </p>
          </div>

          {/* Submit Button */}
          <button type="submit" className="btn-primary w-full" disabled={isLoading}>
            {isLoading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                {t('loading')}
              </span>
            ) : (
              <span>{t('receiptGate.validate')} →</span>
            )}
          </button>

          {/* Error Message */}
          {errorMessage && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
              <p className="text-sm text-red-700">{errorMessage}</p>
            </div>
          )}
        </form>

        {/* Language Selector */}
        <div className="mt-6 text-center">
          <button
            onClick={() => i18n.changeLanguage(i18n.language === 'en' ? 'ar' : 'en')}
            className="text-[#d4af37] hover:text-[#e6c35a] font-semibold"
          >
            {i18n.language === 'en' ? 'العربية' : 'English'}
          </button>
        </div>
      </div>
    </div>
  );
}
