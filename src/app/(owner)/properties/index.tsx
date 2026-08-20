import { ActivityIndicator, Alert, FlatList, Image, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../../hooks/useAuth';
import { useOwnerProperties } from '../../../hooks/useProperties';

type OwnerProperty = { id: string; title: string; address: string; price: number; status: string; property_images?: { url: string; image_order: number }[] };

const statusStyle: Record<string, string> = { available: 'bg-emerald-100 text-emerald-700', rented: 'bg-blue-100 text-blue-700', maintenance: 'bg-amber-100 text-amber-700' };

export default function OwnerProperties() {
  const router = useRouter();
  const { profile } = useAuth();
  const { data, isLoading, error, refetch } = useOwnerProperties(profile?.id);

  const removeProperty = (property: OwnerProperty) => Alert.alert('Delete property?', `“${property.title}” and its gallery will be removed.`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: async () => {
      const { supabase } = await import('../../../lib/supabase');
      const { data: images } = await supabase.from('property_images').select('storage_path').eq('property_id', property.id);
      const storagePaths = (images ?? []).map((image) => image.storage_path).filter((path): path is string => Boolean(path));
      if (storagePaths.length) await supabase.storage.from('property-images').remove(storagePaths);
      const { error: deleteError } = await supabase.from('properties').delete().eq('id', property.id);
      if (deleteError) Alert.alert('Could not delete', deleteError.message); else refetch();
    } },
  ]);

  if (isLoading) return <View className="flex-1 items-center justify-center bg-brand-canvas"><ActivityIndicator color="#0C2340" /></View>;
  if (error) return <View className="flex-1 items-center justify-center bg-brand-canvas px-6"><Text className="text-center text-red-600">Could not load your properties.</Text></View>;

  return <View className="flex-1 bg-brand-canvas px-5 pt-14">
    <View className="flex-row items-start justify-between"><View><Text className="text-xs font-bold uppercase tracking-widest text-brand-gold">Owner portal</Text><Text className="mt-2 text-3xl font-bold text-brand-ink">My properties</Text></View><TouchableOpacity className="rounded-xl bg-brand-navy px-4 py-3" onPress={() => router.push('/(owner)/properties/new')}><Text className="font-bold text-white">Add property</Text></TouchableOpacity></View>
    <FlatList data={(data ?? []) as OwnerProperty[]} keyExtractor={(item) => item.id} contentContainerStyle={{ paddingTop: 24, paddingBottom: 32 }} renderItem={({ item }) => {
      const image = [...(item.property_images ?? [])].sort((a, b) => a.image_order - b.image_order)[0]?.url;
      return <View className="mb-4 overflow-hidden rounded-2xl bg-white shadow-sm"><TouchableOpacity activeOpacity={0.9} onPress={() => router.push({ pathname: '/(owner)/properties/[id]', params: { id: item.id } })}>{image ? <Image source={{ uri: image }} className="h-36 w-full" resizeMode="cover" /> : <View className="h-24 items-center justify-center bg-slate-100"><Text className="text-sm font-semibold text-brand-navy">No photos yet</Text></View>}<View className="p-4"><View className="flex-row justify-between"><Text className="mr-3 flex-1 text-lg font-bold text-brand-ink">{item.title}</Text><Text className={`self-start rounded-full px-2 py-1 text-xs font-bold uppercase ${statusStyle[item.status] ?? 'bg-slate-100 text-slate-600'}`}>{item.status}</Text></View><Text className="mt-1 text-sm text-slate-500" numberOfLines={1}>{item.address}</Text><Text className="mt-3 text-base font-bold text-brand-navy">${item.price}/mo</Text></View></TouchableOpacity><View className="flex-row border-t border-slate-100"><TouchableOpacity className="flex-1 py-3" onPress={() => router.push({ pathname: '/(owner)/properties/[id]', params: { id: item.id } })}><Text className="text-center font-semibold text-brand-navy">Edit</Text></TouchableOpacity><TouchableOpacity className="flex-1 border-l border-slate-100 py-3" onPress={() => removeProperty(item)}><Text className="text-center font-semibold text-red-600">Delete</Text></TouchableOpacity></View></View>;
    }} ListEmptyComponent={<View className="items-center rounded-3xl bg-white p-8"><Text className="text-lg font-bold text-brand-ink">No properties yet</Text><Text className="mt-2 text-center text-slate-500">Create your first listing to start receiving viewing requests.</Text></View>} />
  </View>;
}
