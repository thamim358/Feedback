import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import './lib/i18n';
import ReceiptGate from './pages/ReceiptGate';
import Survey from './pages/Survey';
import ThankYou from './pages/ThankYou';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import KioskWrapper from './components/KioskWrapper';

function App() {
  return (
    <Provider store={store}>
      <Router>
        <Routes>
          {/* Admin Routes (no KioskWrapper) */}
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          
          {/* Survey Routes (with KioskWrapper) */}
          <Route path="/*" element={
            <KioskWrapper>
              <Routes>
                <Route path="/" element={<ReceiptGate />} />
                <Route path="/survey" element={<Survey />} />
                <Route path="/thank-you" element={<ThankYou />} />
              </Routes>
            </KioskWrapper>
          } />
        </Routes>
      </Router>
    </Provider>
  );
}

export default App;

