import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { LabProvider } from './context/LabContext';

import Navbar from './components/Navbar';
import GlossaryModal from './components/GlossaryModal';

import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import ChallengesPage from './pages/ChallengesPage';
import InvestigationPage from './pages/InvestigationPage';
import IncidentResponsePage from './pages/IncidentResponsePage';
import FlagVaultPage from './pages/FlagVaultPage';
import FinalReportPage from './pages/FinalReportPage';
import InstructorPage from './pages/InstructorPage';

export default function App() {
  return (
    <LabProvider>
      <Router>
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
          <Navbar />
          <GlossaryModal />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/challenges" element={<ChallengesPage />} />
              <Route path="/investigation/:caseId" element={<InvestigationPage />} />
              <Route path="/response" element={<IncidentResponsePage />} />
              <Route path="/flags" element={<FlagVaultPage />} />
              <Route path="/report" element={<FinalReportPage />} />
              <Route path="/instructor" element={<InstructorPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </LabProvider>
  );
}
