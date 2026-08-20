import React, { useState } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useProperty } from '../../hooks/useProperties';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';

export default function PropertyDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { profile } = useAuth();
  const [requesting, setRequesting] = useState(false);

  const { data: property, isLoading, error } = useProperty(id);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  if (error || !property) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <Text className="text-red-500">Failed to load property details.</Text>
        <TouchableOpacity onPress={() => router.back()} className="mt-4 p-2 bg-blue-100 rounded">
          <Text className="text-blue-600">Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleRequestViewing = async () => {
    if (!profile) {
      Alert.alert('Sign In Required', 'You must be signed in to request a viewing.');
      return;
    }
    
    setRequesting(true);
    // Request a viewing for tomorrow (just as an example default)
    const requestedDate = new Date();
    requestedDate.setDate(requestedDate.getDate() + 1);

    const { error } = await supabase.from('viewing_requests').insert({
      property_id: property.id,
      requester_id: profile.id,
      requested_date: requestedDate.toISOString(),
      status: 'pending'
    });

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      Alert.alert('Success', 'Viewing request submitted!');
    }
    setRequesting(false);
  };

  const images = [...(property.property_images ?? [])].sort((a: any, b: any) => a.image_order - b.image_order);
  const heroImage = images[0]?.url;

  return (
    <View className="flex-1 bg-white">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Header Image */}
        <View className="relative h-72">
          {heroImage ? (
            <Image source={{ uri: heroImage }} className="w-full h-full" resizeMode="cover" />
          ) : (
            <View className="h-full items-center justify-center bg-sky-100"><Text className="text-5xl">⌂</Text></View>
          )}
          <TouchableOpacity 
            className="absolute top-12 left-4 w-10 h-10 bg-white/80 rounded-full items-center justify-center"
            onPress={() => router.back()}
          >
            <Text className="text-xl font-bold">←</Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View className="p-6">
          <View className="flex-row justify-between items-start mb-2">
            <Text className="text-2xl font-bold text-slate-800 flex-1 mr-4">{property.title}</Text>
            <Text className="text-2xl font-bold text-blue-600">${property.price}<Text className="text-base font-normal text-slate-500">/mo</Text></Text>
          </View>
          
          <Text className="text-base text-slate-500 mb-6">{property.address}</Text>

          <View className="flex-row justify-between border-y border-slate-100 py-4 mb-6">
            <View className="items-center">
              <Text className="text-lg font-bold text-slate-800">{property.bedrooms}</Text>
              <Text className="text-sm text-slate-500">Bedrooms</Text>
            </View>
            <View className="items-center">
              <Text className="text-lg font-bold text-slate-800">{property.bathrooms}</Text>
              <Text className="text-sm text-slate-500">Bathrooms</Text>
            </View>
            <View className="items-center">
              <Text className="text-lg font-bold text-slate-800">{property.size}</Text>
              <Text className="text-sm text-slate-500">Square Ft</Text>
            </View>
            <View className="items-center">
              <Text className="text-lg font-bold text-slate-800 capitalize">{property.categories?.name || 'Any'}</Text>
              <Text className="text-sm text-slate-500">Type</Text>
            </View>
          </View>

          <Text className="text-xl font-bold text-slate-800 mb-3">Description</Text>
          <Text className="text-base text-slate-600 leading-relaxed mb-6">
            {property.description || 'No description provided.'}
          </Text>

          {/* Owner Info */}
          <Text className="text-xl font-bold text-slate-800 mb-3">Listed By</Text>
          <View className="flex-row items-center bg-gray-50 p-4 rounded-xl mb-6">
            {property.profiles?.avatar_url ? (
              <Image source={{ uri: property.profiles.avatar_url }} className="w-12 h-12 rounded-full mr-4" />
            ) : (
              <View className="mr-4 h-12 w-12 items-center justify-center rounded-full bg-sky-200"><Text className="text-lg font-bold text-sky-800">{property.profiles?.full_name?.[0]?.toUpperCase() ?? 'P'}</Text></View>
            )}
            <View>
              <Text className="text-base font-bold text-slate-800">{property.profiles?.full_name || 'Property Owner'}</Text>
              <Text className="text-sm text-slate-500">Contact: {property.profiles?.phone || 'Not provided'}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-100">
        <TouchableOpacity 
          className="bg-blue-600 py-4 rounded-xl items-center"
          onPress={handleRequestViewing}
          disabled={requesting}
        >
          {requesting ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white text-lg font-bold">Request Viewing</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}
