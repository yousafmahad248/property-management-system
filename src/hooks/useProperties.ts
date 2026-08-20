import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';

export function useProperties(category_id?: string, search?: string) {
  return useQuery({
    queryKey: ['properties', { category_id, search }],
    queryFn: async () => {
      let query = supabase
        .from('properties')
        .select(`
          *,
          property_images (url, image_order),
          categories (name)
        `)
        .eq('status', 'available');

      if (category_id) {
        query = query.eq('category_id', category_id);
      }
      if (search) {
        query = query.ilike('title', `%${search}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name')
        .order('name');
      if (error) throw error;
      return data;
    },
  });
}

export function useProperty(id: string) {
  return useQuery({
    queryKey: ['property', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('properties')
        .select(`
          *,
          property_images (url, image_order),
          categories (name),
          profiles (full_name, avatar_url, phone)
        `)
        .eq('id', id)
        .single();
        
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
}

export function useOwnerProperties(ownerId?: string) {
  return useQuery({
    queryKey: ['owner-properties', ownerId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('properties')
        .select('*, categories (name), property_images (id, url, image_order, storage_path)')
        .eq('owner_id', ownerId!)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: Boolean(ownerId),
  });
}
