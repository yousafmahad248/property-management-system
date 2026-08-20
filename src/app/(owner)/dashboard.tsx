import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../hooks/useAuth';

export default function OwnerDashboard() {
  const { signOut, profile } = useAuth();
  const router = useRouter();
  const firstName = profile?.full_name?.split(' ')[0] || 'there';
  return <ScrollView className="flex-1 bg-slate-950" contentContainerStyle={{ padding: 24, paddingTop: 72 }}>
    <Text className="text-sm font-semibold uppercase tracking-widest text-amber-300">Owner portal</Text><Text className="mt-3 text-4xl font-bold text-white">Good to see you, {firstName}.</Text>
    <Text className="mt-3 text-base leading-6 text-slate-300">Keep an eye on your portfolio and discover how your listings look to tenants.</Text>
    <View className="mt-8 flex-row gap-3"><View className="flex-1 rounded-2xl border border-slate-800 bg-slate-900 p-4"><Text className="text-2xl font-bold text-white">0</Text><Text className="mt-1 text-sm text-slate-400">Listings</Text></View><View className="flex-1 rounded-2xl border border-slate-800 bg-slate-900 p-4"><Text className="text-2xl font-bold text-white">0</Text><Text className="mt-1 text-sm text-slate-400">Viewings</Text></View></View>
    <TouchableOpacity className="mt-6 rounded-3xl bg-amber-300 p-6" onPress={() => router.push('/(owner)/properties/index')}><Text className="text-xl font-bold text-slate-950">Manage your properties</Text><Text className="mt-2 text-base text-amber-950">Create listings, update availability, and manage property photos.</Text><Text className="mt-5 font-bold text-slate-950">Open property manager</Text></TouchableOpacity>
    <TouchableOpacity className="mt-8 self-start py-3" onPress={signOut}><Text className="font-semibold text-slate-400">Sign out</Text></TouchableOpacity>
  </ScrollView>;
}
