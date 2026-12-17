import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import Landing from './pages/Landing';
import Home from './pages/Home';
import VerseConnect from './pages/VerseConnect';
import Profile from './pages/Profile';
import Explore from './pages/Explore';
import Messages from './pages/Messages';
import Notifications from './pages/Notifications';
import useThemeStore, { applyThemeToDom } from './store/useThemeStore';
import useAuthStore from './store/useAuthStore';

function App() {
  const { theme } = useThemeStore();
  const { refreshUser } = useAuthStore();

  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  return (
    <Router>
      <Routes>
        {/* The Cinematic Splash Page */}
        <Route path="/" element={<Landing />} />

        {/* The Main Application Layout */}
        <Route element={<AppLayout />}>
          <Route path="/home" element={<Home />} />
          <Route path="/verse-connect" element={<VerseConnect />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/notifications" element={<Notifications />} />
          {/* Fallback & mobile create redirect */}
          <Route path="/create" element={<Navigate to="/home" replace />} />
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;