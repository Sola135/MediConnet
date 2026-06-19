/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import SymptomTriage from './components/SymptomTriage';
import PatientDashboard from './components/PatientDashboard';
import HospitalStaffPortal from './components/HospitalStaffPortal';
import { User } from './types';

export default function App() {
  const [currentView, setCurrentView] = useState<'landing' | 'auth' | 'dashboard' | 'triage'>('landing');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  // Load current session from localStorage on mount
  useEffect(() => {
    try {
      const persistedUser = localStorage.getItem('mediconnect_current_user');
      if (persistedUser) {
        const userObj: User = JSON.parse(persistedUser);
        setCurrentUser(userObj);
        setCurrentView('dashboard');
      }
    } catch (e) {
      console.error('Error loading session from localStorage', e);
    }
  }, []);

  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('mediconnect_current_user');
    setCurrentUser(null);
    setCurrentView('landing');
  };

  const handleUpdateUser = (updatedUser: User) => {
    setCurrentUser(updatedUser);
  };

  const navigateTo = (view: 'landing' | 'auth' | 'dashboard' | 'triage', mode: 'login' | 'register' = 'login') => {
    setAuthMode(mode);
    setCurrentView(view);
  };

  return (
    <div className="w-full min-h-screen bg-[#f8f9ff]">
      {currentView === 'landing' && (
        <LandingPage 
          onNavigate={navigateTo} 
          isLoggedIn={!!currentUser} 
        />
      )}

      {currentView === 'auth' && (
        <AuthPage 
          onAuthSuccess={handleAuthSuccess} 
          onNavigate={(v) => navigateTo(v)} 
          initialMode={authMode}
        />
      )}

      {currentView === 'dashboard' && currentUser && (
        currentUser.role === 'hospital' ? (
          <HospitalStaffPortal 
            user={currentUser} 
            onLogout={handleLogout} 
          />
        ) : (
          <PatientDashboard 
            user={currentUser} 
            onNavigate={(v) => navigateTo(v)} 
            onLogout={handleLogout}
            onUpdateUser={handleUpdateUser}
          />
        )
      )}

      {currentView === 'triage' && currentUser && (
        <SymptomTriage 
          user={currentUser} 
          onNavigate={(v) => navigateTo(v)} 
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}

