import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { useRouter } from 'expo-router';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { useProperty } from '../hooks/useProperties';

type Asset = { uri: string; mimeType?: string | null; fileName?: string | null };
type SavedImage = { id: string; url: string; storage_path?: string | null };
type Category = { id: string; name: string };
const statuses = ['available', 'rented', 'maintenance'];

export function OwnerPropertyEditor({ propertyId }: { propertyId?: string }) {
  const router = useRouter();
  const { profile } = useAuth();
  const { data: property, isLoading } = useProperty(propertyId ?? '');
  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState(''); const [description, setDescription] = useState(''); const [address, setAddress] = useState('');
  const [price, setPrice] = useState(''); const [bedrooms, setBedrooms] = useState(''); const [bathrooms, setBathrooms] = useState(''); const [size, setSize] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null); const [status, setStatus] = useState('available');
  const [newImages, setNewImages] = useState<Asset[]>([]); const [savedImages, setSavedImages] = useState<SavedImage[]>([]); const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });

  useEffect(() => { supabase.from('categories').select('id, name').order('name').then(({ data }) => setCategories(data ?? [])); }, []);
  useEffect(() => { if (!property) return; setTitle(property.title ?? ''); setDescription(property.description ?? ''); setAddress(property.address ?? ''); setPrice(String(property.price ?? '')); setBedrooms(String(property.bedrooms ?? '')); setBathrooms(String(property.bathrooms ?? '')); setSize(String(property.size ?? '')); setCategoryId(property.category_id ?? null); setStatus(property.status ?? 'available'); setSavedImages(property.property_images ?? []); }, [property]);

  const chooseImages = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: 10, quality: 0.8 });
    if (!result.canceled) setNewImages((current) => [...current, ...(result.assets as Asset[])].slice(0, Math.max(0, 10 - savedImages.length)));
  };

  const uploadImages = async (id: string) => {
    setUploadProgress({ current: 0, total: newImages.length });
    for (let index = 0; index < newImages.length; index += 1) {
      const asset = newImages[index];
      const compressed = await ImageManipulator.manipulateAsync(
        asset.uri,
        [{ resize: { width: 1600 } }],
        { compress: 0.75, format: ImageManipulator.SaveFormat.JPEG },
      );
      const path = `${profile!.id}/${id}/${Date.now()}-${index}.jpg`;
      const body = await (await fetch(compressed.uri)).arrayBuffer();
      const { error: uploadError } = await supabase.storage.from('property-images').upload(path, body, { contentType: 'image/jpeg', upsert: false });
      if (uploadError) throw uploadError;
      const { data: publicUrl } = supabase.storage.from('property-images').getPublicUrl(path);
      const { error: imageError } = await supabase.from('property_images').insert({ property_id: id, url: publicUrl.publicUrl, storage_path: path, image_order: savedImages.length + index });
      if (imageError) throw imageError;
      setUploadProgress({ current: index + 1, total: newImages.length });
    }
  };

  const save = async () => {
    if (!profile) return;
    if (!title.trim() || !address.trim() || !price.trim()) { Alert.alert('Missing details', 'Title, address, and monthly price are required.'); return; }
    setSaving(true);
    const payload = { title: title.trim(), description: description.trim() || null, address: address.trim(), price: Number(price), bedrooms: bedrooms ? Number(bedrooms) : null, bathrooms: bathrooms ? Number(bathrooms) : null, size: size ? Number(size) : null, category_id: categoryId, status };
    const request = propertyId ? supabase.from('properties').update(payload).eq('id', propertyId).select('id').single() : supabase.from('properties').insert({ ...payload, owner_id: profile.id }).select('id').single();
    const { data, error } = await request;
    if (error || !data) { setSaving(false); Alert.alert('Could not save property', error?.message ?? 'Please try again.'); return; }
    try { await uploadImages(data.id); Alert.alert('Saved', propertyId ? 'Property updated successfully.' : 'Property created successfully.'); router.back(); } catch (uploadError) { Alert.alert('Property saved', `The property was saved, but one or more images could not upload: ${(uploadError as Error).message}`); router.back(); } finally { setSaving(false); }
  };

  const deleteImage = async (image: SavedImage) => {
    const { error } = await supabase.from('property_images').delete().eq('id', image.id);
    if (error) { Alert.alert('Could not remove image', error.message); return; }
    if (image.storage_path) await supabase.storage.from('property-images').remove([image.storage_path]);
    setSavedImages((images) => images.filter((saved) => saved.id !== image.id));
  };

  if (propertyId && isLoading) return <View className="flex-1 items-center justify-center bg-brand-canvas"><ActivityIndicator color="#0C2340" /></View>;
  const inputClass = 'mt-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-brand-ink';
  return <ScrollView className="flex-1 bg-brand-canvas" contentContainerStyle={{ padding: 20, paddingTop: 60, paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
    <View className="flex-row items-center justify-between"><View><Text className="text-xs font-bold uppercase tracking-widest text-brand-gold">Property manager</Text><Text className="mt-2 text-3xl font-bold text-brand-ink">{propertyId ? 'Edit property' : 'New property'}</Text></View><TouchableOpacity onPress={() => router.back()}><Text className="font-semibold text-brand-navy">Cancel</Text></TouchableOpacity></View>
    <View className="mt-6 rounded-3xl bg-white p-5 shadow-sm"><Text className="text-base font-bold text-brand-ink">Property details</Text><Text className="mt-4 text-sm font-semibold text-slate-700">Title *</Text><TextInput className={inputClass} value={title} onChangeText={setTitle} placeholder="e.g. Greenview Apartment 4B" />
      <Text className="mt-4 text-sm font-semibold text-slate-700">Description</Text><TextInput className={inputClass} value={description} onChangeText={setDescription} multiline textAlignVertical="top" style={{ minHeight: 100 }} placeholder="Describe the property" />
      <Text className="mt-4 text-sm font-semibold text-slate-700">Address *</Text><TextInput className={inputClass} value={address} onChangeText={setAddress} placeholder="Street, city, postal code" />
      <Text className="mt-4 text-sm font-semibold text-slate-700">Monthly price *</Text><TextInput className={inputClass} value={price} onChangeText={setPrice} keyboardType="decimal-pad" placeholder="0" />
      <View className="mt-4 flex-row gap-3"><View className="flex-1"><Text className="text-sm font-semibold text-slate-700">Bedrooms</Text><TextInput className={inputClass} value={bedrooms} onChangeText={setBedrooms} keyboardType="number-pad" placeholder="0" /></View><View className="flex-1"><Text className="text-sm font-semibold text-slate-700">Bathrooms</Text><TextInput className={inputClass} value={bathrooms} onChangeText={setBathrooms} keyboardType="decimal-pad" placeholder="0" /></View><View className="flex-1"><Text className="text-sm font-semibold text-slate-700">Sqft</Text><TextInput className={inputClass} value={size} onChangeText={setSize} keyboardType="decimal-pad" placeholder="0" /></View></View>
    </View>
    <View className="mt-5 rounded-3xl bg-white p-5 shadow-sm"><Text className="text-base font-bold text-brand-ink">Category and status</Text><Text className="mt-4 text-sm font-semibold text-slate-700">Category</Text><View className="mt-2 flex-row flex-wrap gap-2">{categories.length ? categories.map((category) => <TouchableOpacity key={category.id} onPress={() => setCategoryId(category.id)} className={`rounded-full border px-3 py-2 ${categoryId === category.id ? 'border-brand-gold bg-amber-50' : 'border-slate-200 bg-white'}`}><Text className={`text-sm font-semibold ${categoryId === category.id ? 'text-brand-navy' : 'text-slate-600'}`}>{category.name}</Text></TouchableOpacity>) : <Text className="text-sm text-slate-500">No categories configured yet.</Text>}</View><Text className="mt-5 text-sm font-semibold text-slate-700">Status</Text><View className="mt-2 flex-row gap-2">{statuses.map((item) => <TouchableOpacity key={item} onPress={() => setStatus(item)} className={`flex-1 rounded-xl border py-3 ${status === item ? 'border-brand-navy bg-brand-navy' : 'border-slate-200 bg-white'}`}><Text className={`text-center text-xs font-bold capitalize ${status === item ? 'text-white' : 'text-slate-600'}`}>{item}</Text></TouchableOpacity>)}</View></View>
    <View className="mt-5 rounded-3xl bg-white p-5 shadow-sm"><View className="flex-row items-center justify-between"><View><Text className="text-base font-bold text-brand-ink">Photo gallery</Text><Text className="mt-1 text-sm text-slate-500">Add up to 10 photos. Images are compressed before upload.</Text></View><TouchableOpacity disabled={saving || savedImages.length + newImages.length >= 10} className="rounded-xl bg-brand-navy px-4 py-3" onPress={chooseImages}><Text className="font-bold text-white">Add photos</Text></TouchableOpacity></View>{uploadProgress.total > 0 ? <View className="mt-4"><View className="h-2 overflow-hidden rounded-full bg-slate-100"><View className="h-full rounded-full bg-brand-gold" style={{ width: `${(uploadProgress.current / uploadProgress.total) * 100}%` }} /></View><Text className="mt-2 text-sm font-semibold text-brand-navy">Uploading {uploadProgress.current} of {uploadProgress.total} photos</Text></View> : null}<View className="mt-4 flex-row flex-wrap gap-3">{savedImages.map((image) => <View key={image.id} className="relative"><Image source={{ uri: image.url }} className="h-24 w-24 rounded-xl" /><TouchableOpacity className="absolute right-1 top-1 rounded-full bg-white px-2 py-1" onPress={() => deleteImage(image)}><Text className="text-xs font-bold text-red-600">Remove</Text></TouchableOpacity></View>)}{newImages.map((image, index) => <View key={image.uri} className="relative"><Image source={{ uri: image.uri }} className="h-24 w-24 rounded-xl" /><TouchableOpacity className="absolute right-1 top-1 rounded-full bg-white px-2 py-1" onPress={() => setNewImages((images) => images.filter((_, imageIndex) => imageIndex !== index))}><Text className="text-xs font-bold text-red-600">Remove</Text></TouchableOpacity></View>)}</View></View>
    <TouchableOpacity disabled={saving} className="mt-6 rounded-2xl bg-brand-navy py-4" onPress={save}>{saving ? <View className="flex-row items-center justify-center gap-2"><ActivityIndicator color="white" /><Text className="font-bold text-white">{uploadProgress.total ? `Uploading ${uploadProgress.current}/${uploadProgress.total}` : 'Saving property...'}</Text></View> : <Text className="text-center text-base font-bold text-white">{propertyId ? 'Save changes' : 'Create property'}</Text>}</TouchableOpacity>
  </ScrollView>;
}
