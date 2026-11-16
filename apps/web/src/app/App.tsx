import { BrowserRouter } from 'react-router';
import { DataProvider } from '../data/DataProvider';
import { LiveGate } from './LiveGate';
import { AppRoutes } from './routes';
import './global.css';

/** Real videos only: the data comes from the engine's store (no demo data), so the app opens it first. */
export function App() {
  return (
    <LiveGate>
      {(source) => (
        <DataProvider source={source}>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </DataProvider>
      )}
    </LiveGate>
  );
}
