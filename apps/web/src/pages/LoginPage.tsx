import type { UserId } from '@mr/contracts';
import { useNavigate } from 'react-router';
import { Button, Card } from '../components/ui';
import { useCurrentUser } from '../data/DataProvider';

export function LoginPage() {
  const { setUser } = useCurrentUser();
  const nav = useNavigate();
  const go = (u: UserId) => {
    setUser(u);
    nav('/');
  };
  return (
    <div className="shell" style={{ display: 'grid', placeItems: 'center', minHeight: '100vh' }}>
      <Card className="stack" style={{ maxWidth: 380, width: '100%', textAlign: 'center' }}>
        <h1>MedRoyale Editor</h1>
        <p className="muted small">Raw 1v1 video in, scheduled trial reel out.</p>
        <Button variant="ghost" disabled title="Coming in T12">Sign in with Google (coming in T12)</Button>
        <Button onClick={() => go('aamir')}>Continue as Aamir</Button>
        <Button onClick={() => go('imelda')}>Continue as Imelda</Button>
        <p className="footer">Prototype · mock data</p>
      </Card>
    </div>
  );
}
