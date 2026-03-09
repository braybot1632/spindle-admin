import { useState, useEffect } from 'react';
import { Box, Typography, Card, CardContent, Grid, ToggleButtonGroup, ToggleButton, Skeleton } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { fetchRevenue } from '../api/admin';
import PageHeader from '../components/PageHeader';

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
          <Typography variant="caption">{entry.name}: <strong>${entry.value.toLocaleString()}</strong></Typography>
        </Box>
      ))}
    </Box>
  );
};

export default function RevenuePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('monthly');

  useEffect(() => {
    setLoading(true);
    fetchRevenue({ group_by: period })
      .then(({ data: res }) => setData(res.data || res))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [period]);

  const summary = data?.summary || {};
  const chartData = data?.periods || [];

  return (
    <Box>
      <PageHeader title="Revenue" subtitle="Track marketplace earnings and payouts">
        <ToggleButtonGroup size="small" value={period} exclusive onChange={(_, v) => v && setPeriod(v)}>
          <ToggleButton value="daily">Daily</ToggleButton>
          <ToggleButton value="weekly">Weekly</ToggleButton>
          <ToggleButton value="monthly">Monthly</ToggleButton>
        </ToggleButtonGroup>
      </PageHeader>

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {[
          { label: 'Total Volume', value: summary.total_volume, prefix: '$' },
          { label: 'Platform Fees', value: summary.total_fees, prefix: '$' },
          { label: 'Total Payouts', value: summary.total_payouts, prefix: '$' },
          { label: 'Avg Transaction', value: summary.avg_transaction, prefix: '$' },
        ].map(({ label, value, prefix }) => (
          <Grid item xs={6} md={3} key={label}>
            <Card>
              <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500, mb: 0.5 }}>{label}</Typography>
                <Typography variant="h5" fontWeight={700}>
                  {loading ? <Skeleton width={80} /> : `${prefix}${(value || 0).toLocaleString()}`}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2.5 }}>Revenue Over Time</Typography>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="period" fontSize={12} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
              <YAxis fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="volume" fill="#6366f1" radius={[6, 6, 0, 0]} name="Volume" />
              <Bar dataKey="fees" fill="#f43f5e" radius={[6, 6, 0, 0]} name="Fees" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </Box>
  );
}
