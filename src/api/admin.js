import client from './client';

// ── Auth ──
export const login = (email, password) =>
  client.post('/login', { email, password });

export const getMe = () => client.get('/user');

// ── Dashboard ──
export const fetchDashboard = () => client.get('/admin/dashboard');

// ── Users ──
export const fetchUsers = (params) => client.get('/admin/users', { params });
export const fetchUser = (id) => client.get(`/admin/users/${id}`);
export const suspendUser = (id, hideProducts = false) =>
  client.post(`/admin/users/${id}/suspend`, { hide_products: hideProducts });
export const unsuspendUser = (id) => client.post(`/admin/users/${id}/unsuspend`);
export const deleteUser = (id) => client.delete(`/admin/users/${id}`);

// ── Products ──
export const fetchProducts = (params) => client.get('/admin/products', { params });
export const flagProduct = (id, reason, notes) =>
  client.post(`/admin/products/${id}/flag`, { reason, admin_notes: notes });
export const approveProduct = (id) => client.post(`/admin/products/${id}/approve`);
export const removeProduct = (id) => client.delete(`/admin/products/${id}`);

// ── Public Products CRUD ──
export const fetchAllProducts = (params) => client.get('/products', { params });
export const createProduct = (data) => client.post('/products', data);
export const updateProduct = (id, data) => client.post(`/products/${id}`, data);
export const deleteProduct = (id) => client.delete(`/products/${id}`);

// ── Categories ──
export const fetchCategories = () => client.get('/categories');
export const createCategory = (data) => client.post('/categories', data);
export const updateCategory = (id, data) => client.put(`/categories/${id}`, data);
export const deleteCategory = (id) => client.delete(`/categories/${id}`);

// ── Brands ──
export const fetchBrands = () => client.get('/brands');
export const createBrand = (data) => client.post('/brands', data);
export const updateBrand = (id, data) => client.put(`/brands/${id}`, data);
export const deleteBrand = (id) => client.delete(`/brands/${id}`);

// ── Colors ──
export const fetchColors = () => client.get('/colors');
export const createColor = (data) => client.post('/colors', data);
export const updateColor = (id, data) => client.put(`/colors/${id}`, data);
export const deleteColor = (id) => client.delete(`/colors/${id}`);

// ── Sizes ──
export const fetchLetterSizes = () => client.get('/sizes/letter');
export const fetchNumberSizes = () => client.get('/sizes/number');
export const fetchWaistSizes = () => client.get('/sizes/waist');
export const fetchShoeSizes = () => client.get('/sizes/shoe');

// ── Rentals ──
export const fetchRentals = (params) => client.get('/admin/rentals', { params });
export const fetchRental = (id) => client.get(`/admin/rentals/${id}`);
export const issueRefund = (paymentId, amount, reason) =>
  client.post('/admin/refund', { payment_id: paymentId, amount, reason });

// ── Disputes ──
export const fetchDisputes = (params) => client.get('/admin/disputes', { params });
export const resolveDispute = (id, data) => client.post(`/admin/disputes/${id}/resolve`, data);

// ── Revenue ──
export const fetchRevenue = (params) => client.get('/admin/revenue', { params });
export const fetchTransactions = (params) => client.get('/admin/transactions', { params });
