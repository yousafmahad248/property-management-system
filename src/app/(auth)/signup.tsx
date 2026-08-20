import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '../../lib/supabase';

const signupSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['tenant', 'owner']),
});

type SignupFormData = z.infer<typeof signupSchema>;

export default function SignupScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { control, handleSubmit, setValue, watch, formState: { errors } } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: { full_name: '', email: '', password: '', role: 'tenant' }
  });

  const selectedRole = watch('role');

  const onSubmit = async (data: SignupFormData) => {
    setLoading(true);
    
    // Auth signup - the database trigger handles profile creation
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.full_name,
          role: data.role,
        }
      }
    });

    if (error) {
      Alert.alert('Signup Failed', error.message);
    } else {
      Alert.alert('Success', 'Account created successfully! Please sign in.', [
        { text: 'OK', onPress: () => router.replace('/(auth)/login') }
      ]);
    }
    setLoading(false);
  };

  return (
    <ScrollView className="flex-1 bg-brand-canvas" contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
      <View className="px-6 py-10">
        <View className="mb-8">
          <View className="mb-5 h-12 w-12 items-center justify-center rounded-2xl bg-brand-navy"><Text className="text-xl font-bold text-brand-gold">P</Text></View>
          <Text className="text-4xl font-bold text-brand-ink">Create account</Text>
          <Text className="mt-2 text-base text-slate-500">Join your property management platform.</Text>
        </View>

        <View className="rounded-3xl bg-white p-5 shadow-sm">
          <View>
            <Text className="text-sm font-medium text-slate-700 mb-1 ml-1">Full Name</Text>
            <Controller
              control={control}
              name="full_name"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  className={`bg-white border rounded-xl px-4 py-3.5 text-base text-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 ${
                    errors.full_name ? 'border-red-500' : 'border-slate-200'
                  }`}
                  placeholder="John Doe"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                />
              )}
            />
            {errors.full_name && <Text className="text-red-500 text-xs mt-1 ml-1">{errors.full_name.message}</Text>}
          </View>

          <View>
            <Text className="text-sm font-medium text-slate-700 mb-1 ml-1">Email</Text>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  className={`bg-white border rounded-xl px-4 py-3.5 text-base text-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 ${
                    errors.email ? 'border-red-500' : 'border-slate-200'
                  }`}
                  placeholder="you@example.com"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                />
              )}
            />
            {errors.email && <Text className="text-red-500 text-xs mt-1 ml-1">{errors.email.message}</Text>}
          </View>

          <View>
            <Text className="text-sm font-medium text-slate-700 mb-1 ml-1">Password</Text>
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  className={`bg-white border rounded-xl px-4 py-3.5 text-base text-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 ${
                    errors.password ? 'border-red-500' : 'border-slate-200'
                  }`}
                  placeholder="Create a secure password"
                  secureTextEntry
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                />
              )}
            />
            {errors.password && <Text className="text-red-500 text-xs mt-1 ml-1">{errors.password.message}</Text>}
          </View>

          <View>
            <Text className="text-sm font-medium text-slate-700 mb-2 ml-1">I am a...</Text>
            <View className="flex-row gap-3">
              <TouchableOpacity
                className={`flex-1 py-3 rounded-xl border ${selectedRole === 'tenant' ? 'border-brand-gold bg-amber-50' : 'border-slate-200 bg-white'}`}
                onPress={() => setValue('role', 'tenant')}
              >
                <Text className={`text-center font-medium ${selectedRole === 'tenant' ? 'text-blue-700' : 'text-slate-600'}`}>Tenant</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                className={`flex-1 py-3 rounded-xl border ${selectedRole === 'owner' ? 'border-brand-gold bg-amber-50' : 'border-slate-200 bg-white'}`}
                onPress={() => setValue('role', 'owner')}
              >
                <Text className={`text-center font-medium ${selectedRole === 'owner' ? 'text-blue-700' : 'text-slate-600'}`}>Property Owner</Text>
              </TouchableOpacity>
            </View>
            {/* Note: Admin accounts can only be created by existing admins or directly in the DB */}
          </View>

          <TouchableOpacity
            className="mt-6 flex-row items-center justify-center rounded-xl bg-brand-navy py-3.5"
            onPress={handleSubmit(onSubmit)}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white text-base font-semibold text-center">Create Account</Text>
            )}
          </TouchableOpacity>
        </View>

        <View className="mt-8 flex-row justify-center">
          <Text className="text-slate-500">Already have an account? </Text>
          <Link href="/(auth)/login" asChild>
            <TouchableOpacity>
              <Text className="font-semibold text-brand-gold">Sign In</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </View>
    </ScrollView>
  );
}
