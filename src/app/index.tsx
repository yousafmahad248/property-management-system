import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../hooks/useAuth';

export default function Index() {
  const router = useRouter();
  const { session, profile } = useAuth();

  useEffect(() => {
    if (!session || !profile) return;
    router.replace(profile.role === 'admin' ? '/(admin)/dashboard' : profile.role === 'owner' ? '/(owner)/dashboard' : '/(tenant)/dashboard');
  }, [profile, router, session]);

  return (
    <View className="flex-1 items-center justify-center bg-white">
      <ActivityIndicator size="large" color="#3b82f6" />
    </View>
  );
}
