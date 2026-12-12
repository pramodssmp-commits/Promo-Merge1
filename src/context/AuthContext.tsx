import React, { createContext, useState, useEffect } from 'react';
import type { UserProfile, UserRole } from '../types';
import { SEED_PROFILES } from '../data/seedData';
import { supabase, isLiveSupabaseConfigured } from '../lib/supabaseClient';

interface AuthContextType {
  currentUser: UserProfile;
  activeRole: UserRole;
  isAuthenticated: boolean;
  isDemoMode: boolean;
  switchDemoRole: (role: UserRole) => void;
  loginWithEmail: (email: string, role?: UserRole) => Promise<{ success: boolean; error?: string }>;
  registerUser: (data: {
    fullName: string;
    email: string;
    role: UserRole;
    phone?: string;
    organizationName?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  resetPasswordRequest: (email: string) => Promise<{ success: boolean; message: string }>;
  updateProfile: (updates: Partial<UserProfile>) => void;
}

const AUTH_STORAGE_KEY = 'promomerge_auth_user_v1';

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
export { useAuth } from './useAuth';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Default to Aarav (Worker Demo) initially for immediate discovery exploration
  const [currentUser, setCurrentUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved auth profile', e);
      }
    }
    return SEED_PROFILES[0]; // Aarav Sharma (Worker)
  });

  const [isDemoMode] = useState<boolean>(!isLiveSupabaseConfigured);

  useEffect(() => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(currentUser));
  }, [currentUser]);

  // Handle Supabase live auth state if configured
  useEffect(() => {
    const client = supabase;
    if (isLiveSupabaseConfigured && client) {
      client.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          // fetch profile
          client
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single()
            .then(({ data }) => {
              if (data) {
                setCurrentUser({
                  id: data.id,
                  role: data.role as UserRole,
                  email: data.email,
                  fullName: data.full_name,
                  phone: data.phone,
                  bio: data.bio,
                  organizationName: data.organization_name,
                  avatarUrl: data.avatar_url,
                  location: data.location,
                  skills: data.skills || [],
                  rating: Number(data.rating || 5.0),
                  completedJobsCount: data.completed_jobs_count || 0,
                  createdAt: data.created_at,
                });
              }
            });
        }
      });
    }
  }, []);

  const switchDemoRole = (role: UserRole) => {
    const targetSeed = SEED_PROFILES.find((p) => p.role === role);
    if (targetSeed) {
      setCurrentUser(targetSeed);
    } else {
      setCurrentUser((prev) => ({ ...prev, role }));
    }
  };

  const loginWithEmail = async (
    email: string,
    roleOverride?: UserRole
  ): Promise<{ success: boolean; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();

    // Check if it's one of our demo seeds
    const seedMatch = SEED_PROFILES.find((p) => p.email.toLowerCase() === cleanEmail);
    if (seedMatch) {
      setCurrentUser(seedMatch);
      return { success: true };
    }

    // Custom email login
    const targetRole: UserRole = roleOverride || (cleanEmail.includes('provider') ? 'provider' : 'worker');
    const newUser: UserProfile = {
      id: `usr_${Date.now()}`,
      role: targetRole,
      email: cleanEmail,
      fullName: cleanEmail.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      organizationName: targetRole === 'provider' ? 'Local Work Provider' : undefined,
      phone: '+91 98000 00000',
      location: 'Bengaluru, India',
      skills: targetRole === 'worker' ? ['General Support', 'Punctual', 'Community Outreach'] : [],
      completedJobsCount: 0,
      rating: 5.0,
      createdAt: new Date().toISOString(),
    };

    setCurrentUser(newUser);
    return { success: true };
  };

  const registerUser = async (data: {
    fullName: string;
    email: string;
    role: UserRole;
    phone?: string;
    organizationName?: string;
  }): Promise<{ success: boolean; error?: string }> => {
    const newUser: UserProfile = {
      id: `usr_${Date.now()}`,
      role: data.role,
      email: data.email.trim().toLowerCase(),
      fullName: data.fullName.trim(),
      phone: data.phone?.trim() || '+91 98000 00000',
      organizationName: data.role === 'provider' ? data.organizationName?.trim() || 'Local Enterprise' : undefined,
      location: 'Bengaluru, India',
      skills: data.role === 'worker' ? ['Eager Learner', 'Communication'] : [],
      completedJobsCount: 0,
      rating: 5.0,
      createdAt: new Date().toISOString(),
    };

    setCurrentUser(newUser);
    return { success: true };
  };

  const logout = () => {
    // Return to default worker demo profile cleanly
    setCurrentUser(SEED_PROFILES[0]);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    if (isLiveSupabaseConfigured && supabase) {
      supabase.auth.signOut().catch(console.error);
    }
  };

  const resetPasswordRequest = async (email: string) => {
    // Simulated safe password recovery response
    return {
      success: true,
      message: `Password reset instructions have been dispatched to ${email}. Check your inbox.`,
    };
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setCurrentUser((prev) => ({ ...prev, ...updates }));
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        activeRole: currentUser.role,
        isAuthenticated: true,
        isDemoMode,
        switchDemoRole,
        loginWithEmail,
        registerUser,
        logout,
        resetPasswordRequest,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
