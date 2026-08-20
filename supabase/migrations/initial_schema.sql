-- Enums
CREATE TYPE user_role AS ENUM ('admin', 'owner', 'tenant');
CREATE TYPE property_status AS ENUM ('available', 'rented', 'maintenance');
CREATE TYPE lease_status AS ENUM ('active', 'terminated', 'expired');
CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'overdue');
CREATE TYPE maintenance_priority AS ENUM ('low', 'medium', 'high', 'emergency');
CREATE TYPE maintenance_status AS ENUM ('open', 'in_progress', 'resolved');
CREATE TYPE viewing_status AS ENUM ('pending', 'approved', 'rejected', 'completed');

-- Profiles table (extends auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  role user_role NOT NULL DEFAULT 'tenant',
  full_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Categories table
CREATE TABLE categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

-- Properties table
CREATE TABLE properties (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  address TEXT NOT NULL,
  price NUMERIC NOT NULL,
  bedrooms INTEGER,
  bathrooms NUMERIC,
  size NUMERIC,
  status property_status DEFAULT 'available',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Property Images table
CREATE TABLE property_images (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  property_id UUID REFERENCES properties(id) ON DELETE CASCADE NOT NULL,
  url TEXT NOT NULL,
  image_order INTEGER DEFAULT 0
);

-- Leases table
CREATE TABLE leases (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  property_id UUID REFERENCES properties(id) ON DELETE CASCADE NOT NULL,
  tenant_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  rent_amount NUMERIC NOT NULL,
  deposit NUMERIC,
  status lease_status DEFAULT 'active',
  document_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Payments table
CREATE TABLE payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  lease_id UUID REFERENCES leases(id) ON DELETE CASCADE NOT NULL,
  amount NUMERIC NOT NULL,
  due_date DATE NOT NULL,
  paid_date DATE,
  status payment_status DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Maintenance Requests table
CREATE TABLE maintenance_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  property_id UUID REFERENCES properties(id) ON DELETE CASCADE NOT NULL,
  tenant_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  priority maintenance_priority DEFAULT 'medium',
  status maintenance_status DEFAULT 'open',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Maintenance Comments table
CREATE TABLE maintenance_comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  request_id UUID REFERENCES maintenance_requests(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Availability table
CREATE TABLE availability (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  property_id UUID REFERENCES properties(id) ON DELETE CASCADE NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Viewing Requests table
CREATE TABLE viewing_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  property_id UUID REFERENCES properties(id) ON DELETE CASCADE NOT NULL,
  requester_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  requested_date TIMESTAMPTZ NOT NULL,
  status viewing_status DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE leases ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE viewing_requests ENABLE ROW LEVEL SECURITY;

-- Helper function to check role
CREATE OR REPLACE FUNCTION check_user_role(user_id UUID, required_role user_role)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = user_id AND role = required_role
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles Policies
CREATE POLICY "Public profiles are viewable by everyone." ON profiles
  FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile." ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile." ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Categories Policies
CREATE POLICY "Categories are viewable by everyone." ON categories
  FOR SELECT USING (true);
CREATE POLICY "Only admins can insert categories." ON categories
  FOR INSERT WITH CHECK (check_user_role(auth.uid(), 'admin'));
CREATE POLICY "Only admins can update categories." ON categories
  FOR UPDATE USING (check_user_role(auth.uid(), 'admin'));
CREATE POLICY "Only admins can delete categories." ON categories
  FOR DELETE USING (check_user_role(auth.uid(), 'admin'));

-- Properties Policies
CREATE POLICY "Properties are viewable by everyone." ON properties
  FOR SELECT USING (true);
CREATE POLICY "Owners can insert their own properties." ON properties
  FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owners can update own properties." ON properties
  FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "Owners can delete own properties." ON properties
  FOR DELETE USING (auth.uid() = owner_id);
CREATE POLICY "Admins can do everything on properties." ON properties
  FOR ALL USING (check_user_role(auth.uid(), 'admin'));

-- Property Images Policies
CREATE POLICY "Property images are viewable by everyone." ON property_images
  FOR SELECT USING (true);
CREATE POLICY "Owners can manage their property images." ON property_images
  FOR ALL USING (
    EXISTS (SELECT 1 FROM properties WHERE id = property_id AND owner_id = auth.uid()) OR
    check_user_role(auth.uid(), 'admin')
  );

-- Leases Policies
CREATE POLICY "Owners can view their property leases." ON leases
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM properties WHERE id = property_id AND owner_id = auth.uid()) OR
    tenant_id = auth.uid() OR
    check_user_role(auth.uid(), 'admin')
  );
CREATE POLICY "Owners can manage leases." ON leases
  FOR ALL USING (
    EXISTS (SELECT 1 FROM properties WHERE id = property_id AND owner_id = auth.uid()) OR
    check_user_role(auth.uid(), 'admin')
  );

-- Payments Policies
CREATE POLICY "Tenants and Owners can view payments." ON payments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM leases l 
      LEFT JOIN properties p ON l.property_id = p.id
      WHERE l.id = lease_id AND (l.tenant_id = auth.uid() OR p.owner_id = auth.uid())
    ) OR check_user_role(auth.uid(), 'admin')
  );
CREATE POLICY "Tenants can update own payments (e.g. paying)." ON payments
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM leases WHERE id = lease_id AND tenant_id = auth.uid())
  );
CREATE POLICY "Owners can manage payments." ON payments
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM leases l JOIN properties p ON l.property_id = p.id
      WHERE l.id = lease_id AND p.owner_id = auth.uid()
    ) OR check_user_role(auth.uid(), 'admin')
  );

-- Maintenance Requests Policies
CREATE POLICY "Tenants and Owners can view maintenance requests." ON maintenance_requests
  FOR SELECT USING (
    tenant_id = auth.uid() OR
    EXISTS (SELECT 1 FROM properties WHERE id = property_id AND owner_id = auth.uid()) OR
    check_user_role(auth.uid(), 'admin')
  );
CREATE POLICY "Tenants can insert maintenance requests." ON maintenance_requests
  FOR INSERT WITH CHECK (tenant_id = auth.uid());
CREATE POLICY "Owners and Tenants can update maintenance requests." ON maintenance_requests
  FOR UPDATE USING (
    tenant_id = auth.uid() OR
    EXISTS (SELECT 1 FROM properties WHERE id = property_id AND owner_id = auth.uid()) OR
    check_user_role(auth.uid(), 'admin')
  );

-- Maintenance Comments Policies
CREATE POLICY "Involved parties can view comments." ON maintenance_comments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM maintenance_requests r 
      LEFT JOIN properties p ON r.property_id = p.id
      WHERE r.id = request_id AND (r.tenant_id = auth.uid() OR p.owner_id = auth.uid())
    ) OR check_user_role(auth.uid(), 'admin')
  );
CREATE POLICY "Involved parties can insert comments." ON maintenance_comments
  FOR INSERT WITH CHECK (
    user_id = auth.uid() AND
    (
      EXISTS (
        SELECT 1 FROM maintenance_requests r 
        LEFT JOIN properties p ON r.property_id = p.id
        WHERE r.id = request_id AND (r.tenant_id = auth.uid() OR p.owner_id = auth.uid())
      ) OR check_user_role(auth.uid(), 'admin')
    )
  );

-- Availability Policies
CREATE POLICY "Availability is viewable by everyone." ON availability
  FOR SELECT USING (true);
CREATE POLICY "Owners can manage availability." ON availability
  FOR ALL USING (
    EXISTS (SELECT 1 FROM properties WHERE id = property_id AND owner_id = auth.uid()) OR
    check_user_role(auth.uid(), 'admin')
  );

-- Viewing Requests Policies
CREATE POLICY "Viewing requests viewable by requester, owner, admin." ON viewing_requests
  FOR SELECT USING (
    requester_id = auth.uid() OR
    EXISTS (SELECT 1 FROM properties WHERE id = property_id AND owner_id = auth.uid()) OR
    check_user_role(auth.uid(), 'admin')
  );
CREATE POLICY "Users can insert viewing requests." ON viewing_requests
  FOR INSERT WITH CHECK (requester_id = auth.uid());
CREATE POLICY "Owners can update viewing requests." ON viewing_requests
  FOR UPDATE USING (
    requester_id = auth.uid() OR
    EXISTS (SELECT 1 FROM properties WHERE id = property_id AND owner_id = auth.uid()) OR
    check_user_role(auth.uid(), 'admin')
  );

-- Automatically create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', COALESCE((new.raw_user_meta_data->>'role')::user_role, 'tenant'));
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
