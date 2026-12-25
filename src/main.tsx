import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { AuthProvider } from './contexts/AuthContext';
import { DatasetProvider } from './contexts/DatasetContext';
import { LanguageProvider } from './contexts/LanguageContext';

createRoot(document.getElementById('root')!).render(
  <LanguageProvider>
    <AuthProvider>
      <DatasetProvider>
        <App />
      </DatasetProvider>
    </AuthProvider>
  </LanguageProvider>
);
