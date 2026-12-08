import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { InsuranceProvider } from './context/InsuranceContext';
import { DashboardPage } from './pages/DashboardPage';
import { EntryFormPage } from './pages/EntryFormPage';
import { RecordsPage } from './pages/RecordsPage';
import { ReportsPage } from './pages/ReportsPage';
import { SalespersonsPage } from './pages/SalespersonsPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  return (
    <InsuranceProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/records" element={<RecordsPage />} />
          <Route path="/add" element={<EntryFormPage />} />
          <Route path="/edit/:id" element={<EntryFormPage />} />
          <Route path="/salespersons" element={<SalespersonsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </InsuranceProvider>
  );
}
