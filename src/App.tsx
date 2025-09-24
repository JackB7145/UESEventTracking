import React, { useState } from 'react';
import { AuthProvider, useAuth } from './components/AuthContext';
import { Login } from './components/Login';
import { SignUp } from './components/SignUp';
import { Dashboard } from './components/Dashboard';
import { BarcodeRegistration } from './components/BarcodeRegistration';

type View = 'login' | 'signup' | 'dashboard' | 'register';

function AppContent() {
  const [currentView, setCurrentView] = useState<View>('login');
  const { user, loading } = useAuth();

  // Show loading screen while checking session
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // If user is logged in, show dashboard or register page
  if (user) {
    if (currentView === 'register') {
      return (
        <BarcodeRegistration 
          onNavigateBack={() => setCurrentView('dashboard')}
        />
      );
    }
    return (
      <Dashboard 
        onNavigateToRegister={() => setCurrentView('register')}
      />
    );
  }

  // If user is not logged in, show login or signup
  if (currentView === 'signup') {
    return (
      <SignUp 
        onSwitchToLogin={() => setCurrentView('login')}
      />
    );
  }

  return (
    <Login 
      onSwitchToSignup={() => setCurrentView('signup')}
    />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}