import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../hooks/useAuth';

export default function TenantDashboard() {
  const { signOut, profile } = useAuth();
  const router = useRouter();
  const firstName = profile?.full_name?.split(' ')[0] || 'there';

  return <ScrollView className="flex-1 bg-brand-canvas" contentContainerStyle={{ padding: 20, paddingTop: 68 }}>
    <View className="flex-row items-center justify-between"><View><Text className="text-xs font-bold uppercase tracking-widest text-brand-gold">Resident portal</Text><Text className="mt-2 text-3xl font-bold text-brand-ink">Good morning, {firstName}</Text></View><View className="h-11 w-11 items-center justify-center rounded-full bg-brand-navy"><Text className="font-bold text-brand-gold">{firstName[0]?.toUpperCase()}</Text></View></View>
    <Text className="mt-3 text-base leading-6 text-slate-500">Your home, payments, and support in one simple place.</Text>
    <TouchableOpacity className="mt-7 rounded-3xl bg-brand-navy p-6" activeOpacity={0.9} onPress={() => router.push('/properties')}><Text className="text-xs font-bold uppercase tracking-widest text-brand-gold">Explore rentals</Text><Text className="mt-2 text-2xl font-bold text-white">Find a place you love</Text><Text className="mt-2 text-sm leading-5 text-slate-300">Browse available properties and schedule a viewing directly from the app.</Text><View className="mt-5 self-start rounded-xl bg-brand-gold px-4 py-2"><Text className="font-bold text-brand-navy">Browse properties</Text></View></TouchableOpacity>
    <Text className="mt-8 text-xs font-bold uppercase tracking-widest text-slate-500">Your overview</Text>
    <View className="mt-3 flex-row gap-3"><View className="flex-1 rounded-2xl bg-white p-4 shadow-sm"><Text className="text-2xl font-bold text-brand-ink">0</Text><Text className="mt-1 text-sm text-slate-500">Active leases</Text></View><View className="flex-1 rounded-2xl bg-white p-4 shadow-sm"><Text className="text-2xl font-bold text-brand-ink">0</Text><Text className="mt-1 text-sm text-slate-500">Open requests</Text></View></View>
    <View className="mt-5 rounded-2xl bg-white p-5 shadow-sm"><Text className="text-base font-bold text-brand-ink">No active lease yet</Text><Text className="mt-2 text-sm leading-5 text-slate-500">When you move in, your rent, documents, and maintenance requests will appear here.</Text></View>
    <TouchableOpacity className="mt-7 self-start py-3" onPress={signOut}><Text className="font-semibold text-red-600">Sign out</Text></TouchableOpacity>
  </ScrollView>;
}
