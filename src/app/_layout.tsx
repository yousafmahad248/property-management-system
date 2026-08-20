import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import '../global.css';

const queryClient = new QueryClient();

export default function RootLayout() {
  const { session, profile, isLoading, profileError, setSession, fetchProfile, signOut } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        useAuth.setState({ isLoading: false });
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        useAuth.setState({ profile: null, isLoading: false });
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';
    
    if (!session) {
      if (!inAuthGroup) {
        router.replace('/(auth)/login');
      }
    } else if (session && profile) {
      if (inAuthGroup) {
        // Redirect based on role
        switch (profile.role) {
          case 'admin':
            router.replace('/(admin)/dashboard');
            break;
          case 'owner':
            router.replace('/(owner)/dashboard');
            break;
          case 'tenant':
          default:
            router.replace('/(tenant)/dashboard');
            break;
        }
      }
    }
  }, [session, profile, isLoading, segments]);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  if (session && !profile && profileError) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-950 px-6">
        <View className="w-full max-w-sm rounded-3xl bg-white p-6">
          <Text className="text-xl font-bold text-slate-900">Account setup incomplete</Text>
          <Text className="mt-2 text-base leading-6 text-slate-600">{profileError}</Text>
          <Text className="mt-2 text-sm leading-5 text-slate-500">Ask an administrator to run the profile migration, then sign in again.</Text>
          <TouchableOpacity className="mt-6 rounded-xl bg-slate-900 py-3" onPress={signOut}>
            <Text className="text-center font-semibold text-white">Sign out</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      </Stack>
    </QueryClientProvider>
  );
}
