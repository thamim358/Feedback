import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      // Common
      next: 'Next',
      back: 'Back',
      submit: 'Submit',
      loading: 'Loading...',
      error: 'An error occurred. Please try again.',
      
      // Receipt Gate
      receiptGate: {
        title: 'Tell us about your visit',
        subtitle: 'Please enter the information from your receipt',
        restaurantNumber: 'Restaurant Number',
        date: 'Date',
        timeOfVisit: 'Time of Visit',
        orderTotal: 'Take Out Total',
        hour: 'Hour',
        minute: 'Minute',
        ampm: 'AM/PM',
        validate: 'Start Survey',
        invalidRestaurant: 'Invalid restaurant number. Please check your receipt.',
        invalidDate: 'Visit date must be within the last 14 days.',
        fillAllFields: 'Please fill in all required fields.',
        disclaimer: 'Upon completion of this survey, you will be given a validation code that can be used to redeem the offer printed on your receipt. Please write this validation code on your receipt and bring it back to the restaurant to redeem the offer.',
      },
      
      // Order Types
      orderType: {
        title: 'What was your order type?',
        dineIn: 'Dine In',
        takeOut: 'Take Out',
        driveThru: 'Drive Thru',
        delivery: 'Delivery',
      },
      
      // Order Placement
      orderPlacement: {
        title: 'How did you place your order?',
        kiosk: 'Self-service kiosk',
        counter: 'Front counter',
        website: 'FBH Group website',
      },
      
      // Satisfaction
      satisfaction: {
        overall: 'Please rate your overall satisfaction with your FBH Group experience.',
        highlySatisfied: 'Highly Satisfied',
        satisfied: 'Satisfied',
        neither: 'Neither Satisfied nor Dissatisfied',
        dissatisfied: 'Dissatisfied',
        highlyDissatisfied: 'Highly Dissatisfied',
        whyNot: 'You said you were {{rating}} with your FBH Group experience. Please tell us why you were not Highly Satisfied with your experience.',
      },
      
      // Ratings
      ratings: {
        taste: 'Please rate the taste of your food',
        accuracy: 'Please rate the order accuracy',
        speed: 'Please rate the speed of service',
        staffFriendliness: 'Please rate staff friendliness',
        cleanlinessInterior: 'Please rate interior cleanliness',
        cleanlinessExterior: 'Please rate exterior cleanliness',
        value: 'Please rate the value for price',
      },
      
      // Thank You
      thankYou: {
        title: 'Thank You!',
        message: 'We appreciate your feedback.',
        validationCode: 'Your Validation Code:',
        redemption: 'Please write this validation code on your receipt and bring it back to the restaurant to redeem your offer.',
        expiresIn: 'This code expires in 90 days.',
        newSurvey: 'Start New Survey',
      },
      
      // Kiosk
      kiosk: {
        tapToBegin: 'Tap anywhere to begin',
        timeout: 'Session will end in {{seconds}} seconds due to inactivity',
      },
      
      // Language
      language: {
        select: 'Select Language',
        english: 'English',
        arabic: 'العربية',
      },
    },
  },
  ar: {
    translation: {
      // Common
      next: 'التالي',
      back: 'رجوع',
      submit: 'إرسال',
      loading: 'جاري التحميل...',
      error: 'حدث خطأ. يرجى المحاولة مرة أخرى.',
      
      // Receipt Gate
      receiptGate: {
        title: 'أخبرنا عن زيارتك',
        subtitle: 'يرجى إدخال المعلومات من إيصالك',
        restaurantNumber: 'رقم المطعم',
        date: 'التاريخ',
        timeOfVisit: 'وقت الزيارة',
        orderTotal: 'إجمالي الطلب الخارجي',
        hour: 'ساعة',
        minute: 'دقيقة',
        ampm: 'ص/م',
        validate: 'بدء الاستبيان',
        invalidRestaurant: 'رقم المطعم غير صحيح. يرجى التحقق من إيصالك.',
        invalidDate: 'يجب أن يكون تاريخ الزيارة خلال آخر 14 يومًا.',
        fillAllFields: 'يرجى ملء جميع الحقول المطلوبة.',
        disclaimer: 'عند الانتهاء من هذا الاستبيان، ستحصل على رمز التحقق الذي يمكن استخدامه لاسترداد العرض المطبوع على إيصالك. يرجى كتابة رمز التحقق هذا على إيصالك وإعادته إلى المطعم لاسترداد العرض.',
      },
      
      // Order Types
      orderType: {
        title: 'ما نوع طلبك؟',
        dineIn: 'تناول الطعام في المطعم',
        takeOut: 'طلب خارجي',
        driveThru: 'سيارة',
        delivery: 'توصيل',
      },
      
      // Order Placement
      orderPlacement: {
        title: 'كيف قمت بتقديم طلبك؟',
        kiosk: 'كشك الخدمة الذاتية',
        counter: 'المنضدة الأمامية',
        website: 'موقع FBH Group',
      },
      
      // Satisfaction
      satisfaction: {
        overall: 'يرجى تقييم رضاك العام عن تجربتك في FBH Group.',
        highlySatisfied: 'راضٍ جداً',
        satisfied: 'راضٍ',
        neither: 'محايد',
        dissatisfied: 'غير راضٍ',
        highlyDissatisfied: 'غير راضٍ جداً',
        whyNot: 'لقد ذكرت أنك {{rating}} عن تجربتك في FBH Group. يرجى إخبارنا لماذا لم تكن راضياً جداً عن تجربتك.',
      },
      
      // Ratings
      ratings: {
        taste: 'يرجى تقييم طعم الطعام',
        accuracy: 'يرجى تقييم دقة الطلب',
        speed: 'يرجى تقييم سرعة الخدمة',
        staffFriendliness: 'يرجى تقييم لطف الموظفين',
        cleanlinessInterior: 'يرجى تقييم نظافة المطعم الداخلية',
        cleanlinessExterior: 'يرجى تقييم نظافة المطعم الخارجية',
        value: 'يرجى تقييم القيمة مقابل السعر',
      },
      
      // Thank You
      thankYou: {
        title: 'شكراً لك!',
        message: 'نحن نقدر ملاحظاتك.',
        validationCode: 'رمز التحقق الخاص بك:',
        redemption: 'يرجى كتابة رمز التحقق هذا على إيصالك وإعادته إلى المطعم لاسترداد عرضك.',
        expiresIn: 'ينتهي هذا الرمز في 90 يومًا.',
        newSurvey: 'بدء استبيان جديد',
      },
      
      // Kiosk
      kiosk: {
        tapToBegin: 'انقر في أي مكان للبدء',
        timeout: 'ستنتهي الجلسة في {{seconds}} ثانية بسبب عدم النشاط',
      },
      
      // Language
      language: {
        select: 'اختر اللغة',
        english: 'English',
        arabic: 'العربية',
      },
    },
  },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
  });

export default i18n;
