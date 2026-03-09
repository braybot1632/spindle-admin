import { useState, useEffect } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Skeleton, Chip,
  List, ListItem, ListItemAvatar, Avatar, ListItemText,
} from '@mui/material';
import { People, Inventory2, Gavel, AttachMoney, TrendingUp, FavoriteBorder, Visibility } from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { fetchDashboard } from '../api/admin';

const gradients = {
  primary: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
  success: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
  warning: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
  secondary: 'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)',
};

const shadowColors = {
  primary: 'rgba(99, 102, 241, 0.3)',
  success: 'rgba(34, 197, 94, 0.3)',
  warning: 'rgba(245, 158, 11, 0.3)',
  secondary: 'rgba(244, 63, 94, 0.3)',
};

function StatCard({ title, value, subtitle, icon, color = 'primary' }) {
  return (
    <Card>
      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500, mb: 0.75 }}>{title}</Typography>
            <Typography variant="h4" fontWeight={700} sx={{ mb: 0.5 }}>{value ?? <Skeleton width={80} />}</Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: 12 }}>{subtitle}</Typography>
            )}
          </Box>
          <Box sx={{
            width: 48,
            height: 48,
            borderRadius: 2.5,
            background: gradients[color],
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 4px 12px ${shadowColors[color]}`,
            color: 'white',
            flexShrink: 0,
          }}>
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <Box sx={{
      bgcolor: 'white',
      border: '1px solid #e2e8f0',
      borderRadius: 2,
      p: 1.5,
      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
    }}>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>{label}</Typography>
      {payload.map((entry, i) => (
        <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: entry.color }} />
          <Typography variant="caption">{entry.name}: <strong>{entry.value}</strong></Typography>
        </Box>
      ))}
    </Box>
  );
};

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard()
      .then(({ data: res }) => setData(res.data || res))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats || {};
  const userStats = stats.users || {};
  const productStats = stats.products || {};
  const rentalStats = stats.rentals || {};
  const revenueStats = stats.revenue || {};

  // Mock engagement chart data (would come from a dedicated endpoint)
  const engagementData = Array.from({ length: 14 }, (_, i) => ({
    date: new Date(Date.now() - (13 - i) * 86400000).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    users: Math.floor(Math.random() * 50) + 10,
    views: Math.floor(Math.random() * 200) + 50,
    favorites: Math.floor(Math.random() * 30) + 5,
  }));

  return (
    <Box>
      <Box sx={{ mb: 3.5 }}>
        <Typography variant="h4">Dashboard</Typography>
        <Typography variant="subtitle2" sx={{ mt: 0.5 }}>Overview of your marketplace performance</Typography>
      </Box>

      {/* Stat Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        <Grid item xs={6} md={3}>
          <StatCard
            title="Total Users"
            value={loading ? null : userStats.total?.toLocaleString()}
            subtitle={`+${userStats.new_last_7_days || 0} this week`}
            icon={<People />}
            color="primary"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard
            title="Active Listings"
            value={loading ? null : productStats.active_listings?.toLocaleString()}
            subtitle={`${productStats.flagged || 0} flagged`}
            icon={<Inventory2 />}
            color="success"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard
            title="Rentals"
            value={loading ? null : rentalStats.total?.toLocaleString()}
            subtitle={`${rentalStats.active || 0} active`}
            icon={<Gavel />}
            color="warning"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard
            title="Revenue"
            value={loading ? null : `$${(revenueStats.total_platform_fees || 0).toLocaleString()}`}
            subtitle={`$${(revenueStats.total_rental_volume || 0).toLocaleString()} volume`}
            icon={<AttachMoney />}
            color="secondary"
          />
        </Grid>
      </Grid>

      {/* Charts Row */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2.5 }}>User Engagement</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={engagementData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                  <Line type="monotone" dataKey="users" stroke="#6366f1" strokeWidth={2.5} dot={false} name="Active Users" />
                  <Line type="monotone" dataKey="views" stroke="#22c55e" strokeWidth={2.5} dot={false} name="Product Views" />
                  <Line type="monotone" dataKey="favorites" stroke="#f43f5e" strokeWidth={2.5} dot={false} name="Favorites" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>Top Categories</Typography>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} height={44} sx={{ mb: 0.5, borderRadius: 1.5 }} />)
              ) : (
                (data?.stats?.top_categories || []).map((cat, i) => (
                  <Box
                    key={i}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      py: 1.25,
                      px: 1,
                      borderRadius: 1.5,
                      '&:hover': { bgcolor: '#f8fafc' },
                      borderBottom: i < (data?.stats?.top_categories || []).length - 1 ? '1px solid' : 'none',
                      borderColor: 'divider',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Box sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        bgcolor: ['primary.main', 'success.main', 'warning.main', 'secondary.main', 'info.main'][i % 5],
                      }} />
                      <Typography variant="body2" fontWeight={500}>{cat.name}</Typography>
                    </Box>
                    <Chip label={cat.count} size="small" sx={{ bgcolor: '#f1f5f9', fontWeight: 600 }} />
                  </Box>
                ))
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Activity */}
      <Card>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 1.5 }}>Recent Activity</Typography>
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} height={52} sx={{ borderRadius: 1.5 }} />)
          ) : (
            <List dense disablePadding>
              {(data?.recent_activity || []).slice(0, 10).map((item, i) => (
                <ListItem
                  key={i}
                  sx={{
                    px: 1,
                    py: 0.75,
                    borderRadius: 2,
                    '&:hover': { bgcolor: '#f8fafc' },
                  }}
                >
                  <ListItemAvatar>
                    <Avatar sx={{
                      bgcolor: item.type === 'new_user' ? 'primary.light' : item.type === 'new_product' ? 'success.light' : 'warning.light',
                      color: item.type === 'new_user' ? 'primary.dark' : item.type === 'new_product' ? 'success.dark' : 'warning.dark',
                      width: 38,
                      height: 38,
                    }}>
                      {item.type === 'new_user' ? <People fontSize="small" /> : item.type === 'new_product' ? <Inventory2 fontSize="small" /> : <Gavel fontSize="small" />}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={item.description || item.message}
                    secondary={item.created_at ? new Date(item.created_at).toLocaleDateString() : ''}
                    primaryTypographyProps={{ fontSize: 13, fontWeight: 450 }}
                    secondaryTypographyProps={{ fontSize: 11 }}
                  />
                </ListItem>
              ))}
            </List>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
