import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../utils/supabase/client';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface User {
  id: string;
  email: string;
  name: string;
}

interface Event {
  id: string;
  name: string;
  date: string;
  location: string;
  barcode: string;
  registeredAt?: string;
}

interface AuthContextType {
  user: User | null;
  events: Event[];
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => void;
  registerEvent: (barcode: string) => Promise<boolean>;
  refreshEvents: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-258441a5`;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) {
        console.log('Session check error:', error.message);
        return;
      }
      
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email || '',
          name: session.user.user_metadata?.name || 'User'
        });
        await loadUserEvents(session.access_token);
      }
    } catch (error) {
      console.log('Session check error:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserEvents = async (accessToken: string) => {
    try {
      const response = await fetch(`${serverUrl}/events`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setEvents(data.events || []);
      } else {
        console.log('Failed to load events:', await response.text());
      }
    } catch (error) {
      console.log('Load events error:', error);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        console.log('Login error:', error.message);
        return false;
      }

      if (data.user && data.session) {
        setUser({
          id: data.user.id,
          email: data.user.email || '',
          name: data.user.user_metadata?.name || 'User'
        });
        await loadUserEvents(data.session.access_token);
        return true;
      }

      return false;
    } catch (error) {
      console.log('Login error:', error);
      return false;
    }
  };

  const signup = async (email: string, password: string, name: string): Promise<boolean> => {
    try {
      // Create user via server endpoint
      const response = await fetch(`${serverUrl}/signup`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password, name })
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.log('Signup error:', errorData.error);
        return false;
      }

      // Now sign in the user
      return await login(email, password);
    } catch (error) {
      console.log('Signup error:', error);
      return false;
    }
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setEvents([]);
    } catch (error) {
      console.log('Logout error:', error);
    }
  };

  const registerEvent = async (barcode: string): Promise<boolean> => {
    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session?.access_token) {
        console.log('Session error during event registration:', sessionError?.message);
        return false;
      }

      const response = await fetch(`${serverUrl}/register-event`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ barcode })
      });

      if (response.ok) {
        await refreshEvents();
        return true;
      } else {
        const errorData = await response.json();
        console.log('Event registration error:', errorData.error);
        return false;
      }
    } catch (error) {
      console.log('Register event error:', error);
      return false;
    }
  };

  const refreshEvents = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error || !session?.access_token) {
        return;
      }
      await loadUserEvents(session.access_token);
    } catch (error) {
      console.log('Refresh events error:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      events, 
      loading, 
      login, 
      signup, 
      logout, 
      registerEvent, 
      refreshEvents 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}