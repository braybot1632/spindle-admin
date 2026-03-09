import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline, CircularProgress, Box } from '@mui/material';
import theme from './theme/theme';
import { AuthProvider, useAuth } from './context/AuthContext';
import NotificationProvider from './components/NotificationProvider';
import AdminLayout from './components/AdminLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import UsersPage from './pages/UsersPage';
import ProductsPage from './pages/ProductsPage';
import CategoriesPage from './pages/CategoriesPage';
import BrandsPage from './pages/BrandsPage';
import ColorsPage from './pages/ColorsPage';
import SizesPage from './pages/SizesPage';
import RentalsPage from './pages/RentalsPage';
import TransactionsPage from './pages/TransactionsPage';
import RevenuePage from './pages/RevenuePage';
import DisputesPage from './pages/DisputesPage';
import CredentialGuard from './components/CredentialGuard';

function ProtectedRoute({ children }) {
  const { isAdmin, loading } = useAuth();
  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><CircularProgress /></Box>;
  return isAdmin ? children : <Navigate to="/login" />;
}

function PublicRoute({ children }) {
  const { isAdmin, loading } = useAuth();
  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><CircularProgress /></Box>;
  return isAdmin ? <Navigate to="/" /> : children;
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AuthProvider>
          <NotificationProvider>
            <Routes>
              <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
              <Route element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
                <Route index element={<DashboardPage />} />
                <Route path="users" element={<UsersPage />} />
                <Route path="products" element={<ProductsPage />} />
                <Route path="categories" element={<CategoriesPage />} />
                <Route path="brands" element={<BrandsPage />} />
                <Route path="colors" element={<ColorsPage />} />
                <Route path="sizes" element={<SizesPage />} />
                <Route path="rentals" element={<RentalsPage />} />
                <Route path="transactions" element={<TransactionsPage />} />
                <Route path="disputes" element={<DisputesPage />} />
                <Route path="revenue" element={<RevenuePage />} />
              </Route>
            </Routes>
            <CredentialGuard />
          </NotificationProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
