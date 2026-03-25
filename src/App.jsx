import React from 'react';
import AppRouter from './router/AppRouter';
import { Toaster } from 'react-hot-toast';
import { LanguageProvider } from './i18n/LanguageContext';

function App() {
  return (
    <LanguageProvider>
      <AppRouter />
      <Toaster position="top-right" />
    </LanguageProvider>
  );
}

export default App;
