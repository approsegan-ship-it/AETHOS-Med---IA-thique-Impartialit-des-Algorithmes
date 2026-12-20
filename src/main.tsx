import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { AuthProvider } from './contexts/AuthContext';
import { DatasetProvider } from './contexts/DatasetContext';

createRoot(document.getElementById('root')!).render(
  <AuthProvider>
    <DatasetProvider>
      <App />
    </DatasetProvider>
  </AuthProvider>
);
