import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { CallProvider } from './context/CallContext';
import { SettingsProvider } from './context/SettingsContext';
import { ThemeProvider } from './context/ThemeContext';
import App from './App.jsx';
import './App.css';

const root = document.getElementById('root');
if (!root) {
  document.body.innerHTML = '<p style="padding:2rem;font-family:sans-serif;">Error: no se encontró el elemento root.</p>';
} else {
  createRoot(root).render(
    <StrictMode>
      <AuthProvider>
        <DataProvider>
          <CallProvider>
          <SettingsProvider>
            <ThemeProvider>
              <App />
            </ThemeProvider>
          </SettingsProvider>
          </CallProvider>
        </DataProvider>
      </AuthProvider>
    </StrictMode>,
  );
}
