import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Link } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '../../lib/supabase';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const [loading, setLoading] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' }
  });

  const onSubmit = async (data: LoginFormData) => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      Alert.alert('Login Failed', error.message);
    }
    setLoading(false);
  };

  return (
    <View className="flex-1 justify-center bg-brand-canvas px-6">
      <View className="mb-10">
        <View className="mb-6 h-12 w-12 items-center justify-center rounded-2xl bg-brand-navy"><Text className="text-xl font-bold text-brand-gold">P</Text></View>
        <Text className="text-4xl font-bold text-brand-ink">Welcome back</Text>
        <Text className="mt-2 text-base text-slate-500">Sign in to manage your property life.</Text>
      </View>

      <View className="rounded-3xl bg-white p-5 shadow-sm">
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
                placeholder="Enter your email"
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
                placeholder="Enter your password"
                secureTextEntry
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
              />
            )}
          />
          {errors.password && <Text className="text-red-500 text-xs mt-1 ml-1">{errors.password.message}</Text>}
        </View>

        <TouchableOpacity 
          className="mt-2 flex-row justify-end"
          onPress={() => Alert.alert('Coming soon', 'Password reset flow will be implemented soon.')}
        >
          <Text className="text-sm text-blue-600 font-medium">Forgot Password?</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="mt-4 flex-row items-center justify-center rounded-xl bg-brand-navy py-3.5"
          onPress={handleSubmit(onSubmit)}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white text-base font-semibold text-center">Sign In</Text>
          )}
        </TouchableOpacity>
      </View>

      <View className="mt-8 flex-row justify-center">
        <Text className="text-slate-500">Don't have an account? </Text>
        <Link href="/(auth)/signup" asChild>
          <TouchableOpacity>
            <Text className="font-semibold text-brand-gold">Sign Up</Text>
          </TouchableOpacity>
        </Link>
      </View>
    </View>
  );
}
