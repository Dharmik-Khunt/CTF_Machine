import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const LabContext = createContext(null);

export function LabProvider({ children }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeCaseId, setActiveCaseId] = useState(null);
  const [notification, setNotification] = useState(null);
  const [isGlossaryOpen, setIsGlossaryOpen] = useState(false);

  const fetchProfile = useCallback(async () => {
    try {
      const res = await api.getProfile();
      if (res.success) {
        setProfile(res.profile);
      }
    } catch (err) {
      console.error('Failed to fetch profile:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const notify = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(prev => (prev?.message === message ? null : prev));
    }, 4500);
  };

  const login = async (username, displayName) => {
    try {
      const res = await api.login(username, displayName);
      if (res.success) {
        setProfile(res.profile);
        notify(`Welcome to the SOC, Analyst ${res.profile.displayName}!`, 'success');
        return true;
      }
    } catch (err) {
      notify(err.message, 'error');
      return false;
    }
  };

  const updateScoreAndRank = (totalScore, currentRank) => {
    setProfile(prev => prev ? { ...prev, totalScore, currentRank } : prev);
  };

  return (
    <LabContext.Provider
      value={{
        profile,
        loading,
        activeCaseId,
        setActiveCaseId,
        notification,
        notify,
        login,
        fetchProfile,
        updateScoreAndRank,
        isGlossaryOpen,
        setIsGlossaryOpen
      }}
    >
      {children}
    </LabContext.Provider>
  );
}

export function useLab() {
  const context = useContext(LabContext);
  if (!context) {
    throw new Error('useLab must be used within a LabProvider');
  }
  return context;
}
