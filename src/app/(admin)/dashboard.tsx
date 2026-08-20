import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../hooks/useAuth';

export default function AdminDashboard() {
  const { signOut, profile } = useAuth();
  const router = useRouter();
  return <ScrollView className="flex-1 bg-slate-950" contentContainerStyle={{ padding: 24, paddingTop: 72 }}>
    <Text className="text-sm font-semibold uppercase tracking-widest text-violet-300">Administration</Text><Text className="mt-3 text-4xl font-bold text-white">Control center</Text><Text className="mt-3 text-base text-slate-300">Signed in as {profile?.full_name || 'Administrator'}.</Text>
    <View className="mt-8 rounded-3xl border border-slate-800 bg-slate-900 p-6"><Text className="text-lg font-bold text-white">Platform overview</Text><Text className="mt-2 text-sm leading-5 text-slate-400">Property, request, payment, and maintenance management will appear here as data is added.</Text></View>
    <TouchableOpacity className="mt-6 rounded-3xl bg-violet-300 p-6" onPress={() => router.push('/properties')}><Text className="text-xl font-bold text-slate-950">Browse live listings</Text><Text className="mt-2 text-base text-violet-950">Review the tenant-facing marketplace.</Text></TouchableOpacity>
    <TouchableOpacity className="mt-8 self-start py-3" onPress={signOut}><Text className="font-semibold text-slate-400">Sign out</Text></TouchableOpacity>
  </ScrollView>;
}
