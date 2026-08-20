import React, { useState } from 'react';
import { ActivityIndicator, FlatList, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useCategories, useProperties } from '../../hooks/useProperties';

type Property = {
  id: string; title: string; price: number; address: string; bedrooms: number | null;
  bathrooms: number | null; size: number | null; categories?: { name: string } | null; property_images?: { url: string; image_order: number }[];
};

export default function PropertiesList() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const { data: categories } = useCategories();
  const { data: properties, isLoading, error } = useProperties(categoryId, search);

  if (isLoading) return <View className="flex-1 items-center justify-center bg-brand-canvas"><ActivityIndicator size="large" color="#0C2340" /></View>;
  if (error) return <View className="flex-1 items-center justify-center bg-brand-canvas px-6"><Text className="text-center text-red-600">Could not load properties. Please try again.</Text></View>;

  const renderItem = ({ item }: { item: Property }) => {
    const imageUrl = [...(item.property_images ?? [])].sort((a, b) => a.image_order - b.image_order)[0]?.url;
    return <TouchableOpacity className="mb-5 overflow-hidden rounded-2xl bg-white shadow-sm" activeOpacity={0.88} onPress={() => router.push(`/properties/${item.id}`)}>
      <View className="relative">
        {imageUrl ? <Image source={{ uri: imageUrl }} className="h-52 w-full" resizeMode="cover" /> : <View className="h-52 items-center justify-center bg-slate-100"><Text className="text-sm font-semibold text-brand-navy">Property photo coming soon</Text></View>}
        <View className="absolute right-3 top-3 rounded-full bg-emerald-100 px-3 py-1"><Text className="text-xs font-bold text-emerald-700">AVAILABLE</Text></View>
      </View>
      <View className="p-4">
        <View className="flex-row items-start justify-between"><Text className="mr-3 flex-1 text-lg font-bold text-brand-ink">{item.title}</Text><Text className="text-lg font-bold text-brand-navy">${item.price}<Text className="text-xs font-normal text-slate-500">/mo</Text></Text></View>
        {item.categories?.name ? <Text className="mt-2 self-start rounded-full bg-amber-50 px-2 py-1 text-xs font-bold text-amber-800">{item.categories.name}</Text> : null}
        <Text className="mt-2 text-sm text-slate-500" numberOfLines={1}>{item.address}</Text>
        <View className="mt-4 flex-row border-t border-slate-100 pt-3"><Text className="mr-4 text-sm font-medium text-slate-600">{item.bedrooms ?? 0} Beds</Text><Text className="mr-4 text-sm font-medium text-slate-600">{item.bathrooms ?? 0} Baths</Text><Text className="text-sm font-medium text-slate-600">{item.size ?? 0} sqft</Text></View>
      </View>
    </TouchableOpacity>;
  };

  return <View className="flex-1 bg-brand-canvas px-5 pt-14">
    <Text className="text-xs font-bold uppercase tracking-widest text-brand-gold">Property marketplace</Text>
    <Text className="mt-2 text-3xl font-bold text-brand-ink">Find your next home</Text>
    <Text className="mt-1 text-base text-slate-500">Browse homes that are ready for you.</Text>
    <View className="mt-5 flex-row items-center rounded-2xl border border-slate-200 bg-white px-4 py-3">
      <Text className="mr-2 text-sm font-bold text-brand-navy">Search</Text><TextInput className="flex-1 text-base text-brand-ink" placeholder="Name or location" placeholderTextColor="#94A3B8" value={search} onChangeText={setSearch} />
    </View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-4" contentContainerStyle={{ gap: 8, paddingRight: 20 }}>
      <TouchableOpacity onPress={() => setCategoryId(undefined)} className={`rounded-full border px-4 py-2 ${!categoryId ? 'border-brand-navy bg-brand-navy' : 'border-slate-200 bg-white'}`}><Text className={`text-sm font-bold ${!categoryId ? 'text-white' : 'text-slate-600'}`}>All</Text></TouchableOpacity>
      {(categories ?? []).map((category) => <TouchableOpacity key={category.id} onPress={() => setCategoryId(category.id)} className={`rounded-full border px-4 py-2 ${categoryId === category.id ? 'border-brand-navy bg-brand-navy' : 'border-slate-200 bg-white'}`}><Text className={`text-sm font-bold ${categoryId === category.id ? 'text-white' : 'text-slate-600'}`}>{category.name}</Text></TouchableOpacity>)}
    </ScrollView>
    <FlatList data={(properties ?? []) as Property[]} keyExtractor={(item) => item.id} renderItem={renderItem} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 20, paddingBottom: 28 }} ListEmptyComponent={<View className="items-center py-12"><Text className="text-base text-slate-500">No properties found.</Text></View>} />
  </View>;
}
