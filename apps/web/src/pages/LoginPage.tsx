import type { UserId } from '@mr/contracts';
import { useNavigate } from 'react-router';
import { Avatar, Button, Card } from '../components/ui';
import { useCurrentUser } from '../data/DataProvider';

export function LoginPage() {
  const { setUser } = useCurrentUser();
  const nav = useNavigate();
  const go = (u: UserId) => {
    setUser(u);
    nav('/');
  };
  return (
    <main className="login">
      <Card className="login-card">
        <span className="logo-tile"><img src="/medroyale-logo.webp" alt="MedRoyale" width={200} height={56} /></span>
        <div className="page-head">
          <h1>MedRoyale Editor</h1>
          <p className="muted small" style={{ margin: 0 }}>Raw 1v1 video in, scheduled trial reel out.</p>
        </div>
        <Button onClick={() => go('aamir')} icon={<Avatar name="Aamir" size={24} />}>Continue as Aamir</Button>
        <Button variant="secondary" onClick={() => go('imelda')} icon={<Avatar name="Imelda" size={24} />}>Continue as Imelda</Button>
        <div className="divider" aria-hidden="true">or</div>
        <Button variant="secondary" disabled title="Coming soon">Continue with Google · coming soon</Button>
        <p className="footer" style={{ margin: 0 }}>Prototype · mock data</p>
      </Card>
    </main>
  );
}
