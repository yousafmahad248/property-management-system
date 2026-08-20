import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { Session, User } from '@supabase/supabase-js';

type Profile = {
  id: string;
  role: 'admin' | 'owner' | 'tenant';
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
};

interface AuthState {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  isLoading: boolean;
  profileError: string | null;
  setSession: (session: Session | null) => void;
  signOut: () => Promise<void>;
  fetchProfile: (userId: string) => Promise<void>;
}

export const useAuth = create<AuthState>((set) => ({
  session: null,
  user: null,
  profile: null,
  isLoading: true,
  profileError: null,
  setSession: (session) => set({ session, user: session?.user || null, profileError: null }),
  signOut: async () => {
    await supabase.auth.signOut();
    set({ session: null, user: null, profile: null, isLoading: false, profileError: null });
  },
  fetchProfile: async (userId) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
      
    if (error || !data) {
      set({ profile: null, isLoading: false, profileError: error?.message ?? 'Your account profile could not be found.' });
      return;
    }
    set({ profile: data, isLoading: false, profileError: null });
  },
}));
