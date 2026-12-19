import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './lib/supabase';
import { stopDriverTracking } from './lib/backgroundLocation';
import { registerForPush } from './lib/device';

const Ctx = createContext(null);
const MODE_KEY = 'moove.mode';

export function AppProvider({ children }) {
  const [authReady, setAuthReady] = useState(false);
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [driver, setDriver] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [mode, setModeState] = useState('rider');

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    AsyncStorage.getItem(MODE_KEY).then((m) => m && setModeState(m)).catch(() => {});
    return () => sub.subscription.unsubscribe();
  }, []);

  const userId = session?.user?.id;

  const refreshProfile = useCallback(async () => {
    if (!userId) return null;
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    setProfile(data);
    return data;
  }, [userId]);

  const refreshDriver = useCallback(async () => {
    if (!userId) return null;
    const { data } = await supabase.from('drivers').select('*').eq('id', userId).maybeSingle();
    setDriver(data);
    return data;
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      setProfile(null);
      setDriver(null);
      setLoaded(false);
      return;
    }
    let cancelled = false;
    (async () => {
      const [, , v] = await Promise.all([
        refreshProfile(),
        refreshDriver(),
        supabase.from('vehicle_types').select('*').eq('active', true).order('sort'),
      ]);
      if (cancelled) return;
      setVehicles(v.data ?? []);
      setLoaded(true);
      registerForPush(userId);
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, refreshProfile, refreshDriver]);

  const setMode = useCallback((m) => {
    setModeState(m);
    AsyncStorage.setItem(MODE_KEY, m).catch(() => {});
  }, []);

  const signOut = useCallback(async () => {
    if (driver?.online) await supabase.rpc('set_online', { p_online: false });
    await stopDriverTracking();
    await supabase.auth.signOut();
    setMode('rider');
  }, [driver, setMode]);

  return (
    <Ctx.Provider
      value={{
        authReady, session, userId, loaded,
        profile, refreshProfile, driver, setDriver, refreshDriver,
        vehicles, mode, setMode, signOut,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export const useApp = () => useContext(Ctx);
