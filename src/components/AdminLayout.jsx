import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText,
  AppBar, Toolbar, Typography, IconButton, Avatar, Divider, Chip, Tooltip,
} from '@mui/material';
import {
  Dashboard, People, Inventory2, Category, Palette, Straighten,
  LocalOffer, Gavel, ReportProblem, Receipt, TrendingUp, Logout,
  Menu as MenuIcon, ChevronLeft,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const DRAWER_WIDTH = 260;
const DRAWER_COLLAPSED = 72;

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
  const [collapsed, setCollapsed] = useState(false);

  const currentWidth = collapsed ? DRAWER_COLLAPSED : DRAWER_WIDTH;

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Logo & Brand */}
      <Box sx={{ p: collapsed ? 1.5 : 2.5, display: 'flex', alignItems: 'center', gap: 1.5, justifyContent: collapsed ? 'center' : 'flex-start' }}>
        <Box sx={{
          width: 36, height: 36, borderRadius: 2,
          background: 'linear-gradient(135deg, #6366f1 0%, #818cf8 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Typography variant="h6" sx={{ color: 'white', fontWeight: 800, fontSize: 16 }}>S</Typography>
        </Box>
        {!collapsed && (
          <Box sx={{ overflow: 'hidden' }}>
            <Typography variant="h6" sx={{ lineHeight: 1.2, fontSize: 15, whiteSpace: 'nowrap' }}>Spindle Admin</Typography>
            <Typography variant="caption" color="text.secondary">Marketplace Manager</Typography>
          </Box>
        )}
      </Box>

      <Divider />

      {/* Navigation */}
      <List sx={{ flex: 1, px: collapsed ? 1 : 1.5, py: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        {navItems.map((item, i) =>
          item.divider ? (
            !collapsed ? (
              <Typography key={i} variant="overline" sx={{ display: 'block', px: 1.5, pt: 2, pb: 0.5, color: 'text.secondary', fontSize: 11 }}>
                {item.label}
              </Typography>
            ) : (
              <Divider key={i} sx={{ my: 1 }} />
            )
          ) : (
            <Tooltip key={item.path} title={collapsed ? item.label : ''} placement="right" arrow>
              <ListItemButton
                selected={location.pathname === item.path}
                onClick={() => { navigate(item.path); setMobileOpen(false); }}
                sx={{
                  borderRadius: 2, mb: 0.3, py: 1,
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  px: collapsed ? 1.5 : 2,
                  '&.Mui-selected': {
                    bgcolor: 'primary.main',
                    color: 'white',
                    '& .MuiListItemIcon-root': { color: 'white' },
                  },
                  '&.Mui-selected:hover': { bgcolor: 'primary.dark' },
                  transition: 'all 0.15s ease-in-out',
                }}
              >
                <ListItemIcon sx={{ minWidth: collapsed ? 0 : 36, color: 'inherit' }}>{item.icon}</ListItemIcon>
                {!collapsed && (
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{ fontSize: 14, fontWeight: location.pathname === item.path ? 600 : 400 }}
                  />
                )}
              </ListItemButton>
            </Tooltip>
          )
        )}
      </List>

      <Divider />

      {/* Collapse Toggle (desktop only) */}
      <Box sx={{ display: { xs: 'none', md: 'flex' }, justifyContent: 'center', py: 1 }}>
        <IconButton size="small" onClick={() => setCollapsed(!collapsed)} sx={{ color: 'text.secondary' }}>
          <ChevronLeft sx={{ transform: collapsed ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
        </IconButton>
      </Box>

      {/* User Info */}
      <Box sx={{ p: collapsed ? 1.5 : 2, display: 'flex', alignItems: 'center', gap: 1.5, justifyContent: collapsed ? 'center' : 'flex-start' }}>
        <Tooltip title={collapsed ? `${user?.name || 'Admin'} — Logout` : ''} placement="right" arrow>
          <Avatar
            sx={{
              width: 32, height: 32,
              background: 'linear-gradient(135deg, #818cf8 0%, #6366f1 100%)',
              fontSize: 14, cursor: collapsed ? 'pointer' : 'default',
              flexShrink: 0,
            }}
            onClick={collapsed ? logout : undefined}
          >
            {user?.name?.[0] || 'A'}
          </Avatar>
        </Tooltip>
        {!collapsed && (
          <>
            <Box sx={{ flex: 1, overflow: 'hidden' }}>
              <Typography variant="body2" fontWeight={600} noWrap>{user?.name || 'Admin'}</Typography>
              <Chip label={user?.role} size="small" color="primary" variant="outlined" sx={{ height: 18, fontSize: 10 }} />
            </Box>
            <IconButton size="small" onClick={logout} sx={{ color: 'text.secondary' }}>
              <Logout fontSize="small" />
            </IconButton>
          </>
        )}
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Mobile drawer */}
      <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)}
        sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}>
        {drawerContent}
      </Drawer>

      {/* Desktop drawer */}
      <Drawer variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': {
            width: currentWidth,
            borderRight: '1px solid',
            borderColor: 'divider',
            transition: 'width 0.2s ease-in-out',
            overflowX: 'hidden',
          },
        }}>
        {drawerContent}
      </Drawer>

      {/* Main content */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', transition: 'margin-left 0.2s ease-in-out' }}>
        <AppBar position="sticky" elevation={0} sx={{ bgcolor: 'background.paper', borderBottom: '1px solid', borderColor: 'divider', display: { md: 'none' } }}>
          <Toolbar>
            <IconButton edge="start" onClick={() => setMobileOpen(true)}><MenuIcon /></IconButton>
            <Typography variant="h6" color="text.primary" sx={{ ml: 1 }}>Spindle Admin</Typography>
          </Toolbar>
        </AppBar>

        <Box component="main" sx={{ flex: 1, p: { xs: 2, md: 3 }, maxWidth: 1400, width: '100%' }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
