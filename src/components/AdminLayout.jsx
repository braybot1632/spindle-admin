import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText,
  AppBar, Toolbar, Typography, IconButton, Avatar, Divider, Chip,
} from '@mui/material';
import {
  Dashboard, People, Inventory2, Category, Palette, Straighten,
  LocalOffer, Gavel, ReportProblem, Receipt, TrendingUp, Logout, Menu as MenuIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const DRAWER_WIDTH = 264;

const navItems = [
  { label: 'Dashboard', icon: <Dashboard />, path: '/' },
  { divider: true, label: 'Management' },
  { label: 'Users', icon: <People />, path: '/users' },
  { label: 'Products', icon: <Inventory2 />, path: '/products' },
  { label: 'Categories', icon: <Category />, path: '/categories' },
  { label: 'Brands', icon: <LocalOffer />, path: '/brands' },
  { label: 'Colors', icon: <Palette />, path: '/colors' },
  { label: 'Sizes', icon: <Straighten />, path: '/sizes' },
  { divider: true, label: 'Operations' },
  { label: 'Rentals', icon: <Gavel />, path: '/rentals' },
  { label: 'Disputes', icon: <ReportProblem />, path: '/disputes' },
  { label: 'Transactions', icon: <Receipt />, path: '/transactions' },
  { label: 'Revenue', icon: <TrendingUp />, path: '/revenue' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Brand header */}
      <Box sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box sx={{
          width: 38,
          height: 38,
          borderRadius: 2.5,
          background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 8px rgba(99, 102, 241, 0.35)',
        }}>
          <Typography variant="h6" sx={{ color: 'white', fontWeight: 800, fontSize: 16 }}>S</Typography>
        </Box>
        <Box>
          <Typography variant="h6" sx={{ lineHeight: 1.2, fontSize: 15, fontWeight: 700 }}>Spindle Admin</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: 11 }}>Marketplace Manager</Typography>
        </Box>
      </Box>

      <Divider sx={{ mx: 2 }} />

      {/* Navigation */}
      <List sx={{ flex: 1, px: 1.5, py: 1, overflowY: 'auto' }}>
        {navItems.map((item, i) =>
          item.divider ? (
            <Typography
              key={i}
              variant="overline"
              sx={{
                display: 'block',
                px: 1.5,
                pt: 2.5,
                pb: 0.75,
                color: 'text.secondary',
                fontSize: 10.5,
                fontWeight: 700,
                letterSpacing: '0.08em',
              }}
            >
              {item.label}
            </Typography>
          ) : (
            <ListItemButton
              key={item.path}
              selected={location.pathname === item.path}
              onClick={() => { navigate(item.path); setMobileOpen(false); }}
              sx={{
                borderRadius: 2,
                mb: 0.3,
                py: 0.9,
                px: 1.5,
                '&.Mui-selected': {
                  bgcolor: 'primary.main',
                  color: 'white',
                  boxShadow: '0 2px 8px rgba(99, 102, 241, 0.35)',
                  '& .MuiListItemIcon-root': { color: 'white' },
                  '&:hover': { bgcolor: 'primary.dark' },
                },
                '&:not(.Mui-selected):hover': {
                  bgcolor: 'action.hover',
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>{item.icon}</ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontSize: 13.5,
                  fontWeight: location.pathname === item.path ? 600 : 450,
                }}
              />
            </ListItemButton>
          )
        )}
      </List>

      <Divider sx={{ mx: 2 }} />

      {/* User section */}
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Avatar sx={{
          width: 34,
          height: 34,
          background: 'linear-gradient(135deg, #818cf8 0%, #6366f1 100%)',
          fontSize: 14,
          fontWeight: 600,
        }}>
          {user?.name?.[0] || 'A'}
        </Avatar>
        <Box sx={{ flex: 1, overflow: 'hidden' }}>
          <Typography variant="body2" fontWeight={600} noWrap sx={{ fontSize: 13 }}>{user?.name || 'Admin'}</Typography>
          <Chip
            label={user?.role}
            size="small"
            color="primary"
            variant="outlined"
            sx={{ height: 18, fontSize: 10, mt: 0.25 }}
          />
        </Box>
        <IconButton size="small" onClick={logout} sx={{ color: 'text.secondary' }}>
          <Logout fontSize="small" />
        </IconButton>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, borderRight: 'none', boxShadow: 5 },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            borderRight: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Main content */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            bgcolor: 'background.paper',
            borderBottom: '1px solid',
            borderColor: 'divider',
            display: { md: 'none' },
          }}
        >
          <Toolbar>
            <IconButton edge="start" onClick={() => setMobileOpen(true)}>
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" color="text.primary" sx={{ ml: 1, fontWeight: 700 }}>
              Spindle Admin
            </Typography>
          </Toolbar>
        </AppBar>

        <Box component="main" sx={{ flex: 1, p: { xs: 2, md: 3.5 }, maxWidth: 1400, width: '100%' }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
