import { useState, useEffect } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Skeleton, Chip,
  List, ListItem, ListItemAvatar, Avatar, ListItemText,
} from '@mui/material';
import { People, Inventory2, Gavel, AttachMoney, TrendingUp, FavoriteBorder, Visibility } from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { fetchDashboard } from '../api/admin';

function StatCard({ title, value, subtitle, icon, color = 'primary' }) {
  return (
    <Card>
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>{title}</Typography>
            <Typography variant="h4" fontWeight={700}>{value ?? <Skeleton width={80} />}</Typography>
            {subtitle && <Typography variant="caption" color="text.secondary">{subtitle}</Typography>}
          </Box>
          <Box sx={{ width: 44, height: 44, borderRadius: 2, bgcolor: `${color}.main`, opacity: 0.12, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            <Box sx={{ position: 'absolute', color: `${color}.main` }}>{icon}</Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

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
      <Typography variant="h4" sx={{ mb: 3 }}>Dashboard</Typography>

      {/* Stat Cards */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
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
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>User Engagement (14 days)</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={engagementData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Line type="monotone" dataKey="users" stroke="#6366f1" strokeWidth={2} dot={false} name="Active Users" />
                  <Line type="monotone" dataKey="views" stroke="#22c55e" strokeWidth={2} dot={false} name="Product Views" />
                  <Line type="monotone" dataKey="favorites" stroke="#f43f5e" strokeWidth={2} dot={false} name="Favorites" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Top Categories</Typography>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} height={40} sx={{ mb: 1 }} />)
              ) : (
                (data?.stats?.top_categories || []).map((cat, i) => (
                  <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="body2">{cat.name}</Typography>
                    <Chip label={cat.count} size="small" color="primary" variant="outlined" />
                  </Box>
                ))
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Activity */}
      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 1 }}>Recent Activity</Typography>
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} height={48} />)
          ) : (
            <List dense>
              {(data?.recent_activity || []).slice(0, 10).map((item, i) => (
                <ListItem key={i} sx={{ px: 0 }}>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: item.type === 'new_user' ? 'primary.light' : item.type === 'new_product' ? 'success.light' : 'warning.light', width: 36, height: 36 }}>
                      {item.type === 'new_user' ? <People fontSize="small" /> : item.type === 'new_product' ? <Inventory2 fontSize="small" /> : <Gavel fontSize="small" />}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={item.description || item.message}
                    secondary={item.created_at ? new Date(item.created_at).toLocaleDateString() : ''}
                    primaryTypographyProps={{ fontSize: 13 }}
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
