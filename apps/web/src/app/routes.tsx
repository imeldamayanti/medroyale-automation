import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { Layout } from '../components/Layout';
import { useCurrentUser } from '../data/DataProvider';
import { BoardPage } from '../pages/BoardPage';
import { LoginPage } from '../pages/LoginPage';
import { NewVideoPage } from '../pages/NewVideoPage';
import { VideoWizardPage } from '../pages/VideoWizardPage';

function RequireUser({ children }: { children: ReactNode }) {
  const { user } = useCurrentUser();
  return user ? <>{children}</> : <Navigate to="/login" replace />;
}

const Soon = ({ name }: { name: string }) => <p className="muted">{name}: coming next.</p>;

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireUser><Layout /></RequireUser>}>
        <Route index element={<BoardPage />} />
        <Route path="videos/new" element={<NewVideoPage />} />
        <Route path="videos/:id/:step" element={<VideoWizardPage />} />
        <Route path="calendar" element={<Soon name="Calendar" />} />
        <Route path="recap" element={<Soon name="Recap" />} />
        <Route path="styles" element={<Soon name="Styles" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
