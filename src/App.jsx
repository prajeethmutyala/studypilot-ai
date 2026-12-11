import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StudyProvider } from './context/StudyContext';
import { AppShell } from './components/layout/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { StudyPlannerPage } from './pages/StudyPlannerPage';
import { AiTutorPage } from './pages/AiTutorPage';
import { SyllabusPage } from './pages/SyllabusPage';
import { ProgressPage } from './pages/ProgressPage';
import { EnergyCheckInPage } from './pages/EnergyCheckInPage';

export default function App() {
  return (
    <StudyProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/planner" element={<StudyPlannerPage />} />
            <Route path="/tutor" element={<AiTutorPage />} />
            <Route path="/syllabus" element={<SyllabusPage />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="/energy" element={<EnergyCheckInPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </StudyProvider>
  );
}
