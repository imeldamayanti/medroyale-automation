import type { UserId } from '@mr/contracts';
import { useNavigate } from 'react-router';
import { Avatar, Button, Card, Icon } from '../components/ui';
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
        <div className="login-logo"><img src="/medroyale-logo.webp" alt="MedRoyale" /></div>
        <div className="stack" style={{ gap: 8 }}>
          <h1>Web Editor</h1>
          <p className="muted">Drop a raw 1v1 game. The AI suggests a hook and edits it. You approve each step.</p>
        </div>
        <div className="stack" style={{ gap: 12 }}>
          <Button variant="secondary" className="person-btn" onClick={() => go('aamir')}>
            <Avatar name="Aamir" size={32} />
            <span className="b6">Continue as Aamir</span>
            <span className="sp" />
            <Icon name="chevron-right" className="muted" />
          </Button>
          <Button variant="secondary" className="person-btn" onClick={() => go('imelda')}>
            <Avatar name="Imelda" size={32} />
            <span className="b6">Continue as Imelda</span>
            <span className="sp" />
            <Icon name="chevron-right" className="muted" />
          </Button>
        </div>
        <div className="divider" aria-hidden="true">or</div>
        <div className="stack" style={{ gap: 8 }}>
          <Button variant="secondary" className="person-btn" style={{ justifyContent: 'center' }} disabled title="Coming soon">
            <Icon name="lock" />
            Continue with Google
            <span className="locked-chip">coming soon</span>
          </Button>
          <span className="hint" style={{ justifyContent: 'center' }}>Only Imelda and Aamir can sign in.</span>
        </div>
        <p className="footer">Prototype · mock data</p>
      </Card>
    </main>
  );
}
