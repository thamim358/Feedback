import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { updateActivity, setIdle, selectIsKioskMode, selectIdleTimeout } from '../store/uiSlice';
import { resetSurvey } from '../store/surveySlice';

export default function KioskWrapper({ children }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const isKioskMode = useSelector(selectIsKioskMode);
  const idleTimeout = useSelector(selectIdleTimeout);

  const [showTimeout, setShowTimeout] = useState(false);
  const [countdown, setCountdown] = useState(10);

  useEffect(() => {
    // Check if kiosk mode is enabled via URL parameter
    const params = new URLSearchParams(window.location.search);
    if (params.get('kiosk') === 'true') {
      // Enable kiosk mode features
      document.body.classList.add('kiosk-mode');
    }
  }, []);

  useEffect(() => {
    if (!isKioskMode) return;

    let idleTimer;
    let countdownTimer;

    const resetIdleTimer = () => {
      dispatch(updateActivity());
      setShowTimeout(false);
      setCountdown(10);

      clearTimeout(idleTimer);
      clearInterval(countdownTimer);

      // Set new idle timer
      idleTimer = setTimeout(() => {
        dispatch(setIdle(true));
        setShowTimeout(true);
        setCountdown(10);

        // Start countdown
        countdownTimer = setInterval(() => {
          setCountdown((prev) => {
            if (prev <= 1) {
              // Reset survey and go to home
              dispatch(resetSurvey());
              navigate('/');
              clearInterval(countdownTimer);
              return 10;
            }
            return prev - 1;
          });
        }, 1000);
      }, idleTimeout * 1000);
    };

    // Activity listeners
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach((event) => {
      document.addEventListener(event, resetIdleTimer);
    });

    resetIdleTimer();

    return () => {
      clearTimeout(idleTimer);
      clearInterval(countdownTimer);
      events.forEach((event) => {
        document.removeEventListener(event, resetIdleTimer);
      });
    };
  }, [isKioskMode, idleTimeout, dispatch, navigate]);

  return (
    <>
      {children}
      
      {/* Idle Timeout Warning */}
      {isKioskMode && showTimeout && location.pathname !== '/' && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="glass-card p-8 max-w-md text-center animate-fade-in">
            <div className="text-6xl mb-4">⏱️</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">
              Session Timeout
            </h3>
            <p className="text-gray-600 mb-6">
              Due to inactivity, this session will end in
            </p>
            <div className="text-6xl font-bold text-[#d4af37] mb-6">
              {countdown}
            </div>
            <p className="text-sm text-gray-500">
              Tap anywhere to continue
            </p>
          </div>
        </div>
      )}
    </>
  );
}
