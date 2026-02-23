-- Enable Row Level Security on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- Users table RLS policies
-- Admins can see all users
CREATE POLICY "Admins can view all users" ON users
  FOR SELECT
  USING (
    (SELECT role FROM users WHERE id = auth.uid()) = 'admin'
  );

-- Users can view their own profile
CREATE POLICY "Users can view their own profile" ON users
  FOR SELECT
  USING (auth.uid() = id);

-- Admins can insert users
CREATE POLICY "Admins can create users" ON users
  FOR INSERT
  WITH CHECK (
    (SELECT role FROM users WHERE id = auth.uid()) = 'admin'
  );

-- Admins can update users
CREATE POLICY "Admins can update users" ON users
  FOR UPDATE
  USING (
    (SELECT role FROM users WHERE id = auth.uid()) = 'admin'
  );

-- Users can update their own profile
CREATE POLICY "Users can update their own profile" ON users
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Admins can delete users
CREATE POLICY "Admins can delete users" ON users
  FOR DELETE
  USING (
    (SELECT role FROM users WHERE id = auth.uid()) = 'admin'
  );

-- Stores table RLS policies
-- Everyone can view active stores
CREATE POLICY "Everyone can view active stores" ON stores
  FOR SELECT
  USING (is_active = true);

-- Store owners can view their own stores
CREATE POLICY "Store owners can view their own stores" ON stores
  FOR SELECT
  USING (created_by = auth.uid());

-- Admins can view all stores
CREATE POLICY "Admins can view all stores" ON stores
  FOR SELECT
  USING (
    (SELECT role FROM users WHERE id = auth.uid()) = 'admin'
  );

-- Store owners and admins can create stores
CREATE POLICY "Store owners and admins can create stores" ON stores
  FOR INSERT
  WITH CHECK (
    (SELECT role FROM users WHERE id = auth.uid()) IN ('store_owner', 'admin')
  );

-- Store owners can update their own stores, admins can update any
CREATE POLICY "Store owners can update their own stores" ON stores
  FOR UPDATE
  USING (
    created_by = auth.uid() OR
    (SELECT role FROM users WHERE id = auth.uid()) = 'admin'
  )
  WITH CHECK (
    created_by = auth.uid() OR
    (SELECT role FROM users WHERE id = auth.uid()) = 'admin'
  );

-- Only admins can delete stores
CREATE POLICY "Admins can delete stores" ON stores
  FOR DELETE
  USING (
    (SELECT role FROM users WHERE id = auth.uid()) = 'admin'
  );

-- Ratings table RLS policies
-- Everyone can view approved ratings on active stores
CREATE POLICY "Everyone can view ratings on active stores" ON ratings
  FOR SELECT
  USING (
    (SELECT is_active FROM stores WHERE id = store_id) = true
  );

-- Customers can rate stores
CREATE POLICY "Users can create ratings" ON ratings
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Customers can update their own ratings
CREATE POLICY "Users can update their own ratings" ON ratings
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Customers can delete their own ratings
CREATE POLICY "Users can delete their own ratings" ON ratings
  FOR DELETE
  USING (auth.uid() = user_id);

-- Store owners can view ratings on their stores
CREATE POLICY "Store owners can view ratings on their stores" ON ratings
  FOR SELECT
  USING (
    (SELECT created_by FROM stores WHERE id = store_id) = auth.uid()
  );

-- Admins can view all ratings
CREATE POLICY "Admins can view all ratings" ON ratings
  FOR SELECT
  USING (
    (SELECT role FROM users WHERE id = auth.uid()) = 'admin'
  );

-- Audit log RLS policies
-- Admins can view audit logs
CREATE POLICY "Admins can view audit logs" ON audit_log
  FOR SELECT
  USING (
    (SELECT role FROM users WHERE id = auth.uid()) = 'admin'
  );

-- Only admins can insert audit logs
CREATE POLICY "Admins can create audit logs" ON audit_log
  FOR INSERT
  WITH CHECK (
    (SELECT role FROM users WHERE id = auth.uid()) = 'admin'
  );
