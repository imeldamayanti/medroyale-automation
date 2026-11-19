import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { Layout } from '../components/Layout';
import { useCurrentUser } from '../data/DataProvider';
import { BoardPage } from '../pages/BoardPage';
import { CalendarPage } from '../pages/CalendarPage';
import { PlanPage } from '../pages/PlanPage';
import { RecapPage } from '../pages/RecapPage';
import { StylesPage } from '../pages/StylesPage';
import { LoginPage } from '../pages/LoginPage';
import { NewVideoPage } from '../pages/NewVideoPage';
import { VideoWizardPage } from '../pages/VideoWizardPage';

function RequireUser({ children }: { children: ReactNode }) {
  const { user } = useCurrentUser();
  return user ? <>{children}</> : <Navigate to="/login" replace />;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireUser><Layout /></RequireUser>}>
        <Route index element={<BoardPage />} />
        <Route path="videos/new" element={<NewVideoPage />} />
        <Route path="videos/:id/:step" element={<VideoWizardPage />} />
        <Route path="plan" element={<PlanPage />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="recap" element={<RecapPage />} />
        <Route path="styles" element={<StylesPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
