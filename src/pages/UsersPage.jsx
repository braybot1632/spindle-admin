import { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, TextField, InputAdornment, Button, Chip, IconButton,
  Dialog, DialogTitle, DialogContent, DialogActions, Alert, Grid,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { Search, Block, CheckCircle, Delete, Visibility } from '@mui/icons-material';
import { fetchUsers, suspendUser, unsuspendUser, deleteUser, fetchUser } from '../api/admin';
import PageHeader from '../components/PageHeader';

export default function UsersPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 25 });
  const [rowCount, setRowCount] = useState(0);
  const [detail, setDetail] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await fetchUsers({
        page: paginationModel.page + 1,
        per_page: paginationModel.pageSize,
        search: search || undefined,
      });
      setRows(data.data || []);
      setRowCount(data.meta?.total || data.total || 0);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [paginationModel, search]);

  useEffect(() => { load(); }, [load]);

  const handleSuspend = async (id) => {
    if (!confirm('Suspend this user?')) return;
    await suspendUser(id, true);
    load();
  };

  const handleUnsuspend = async (id) => {
    await unsuspendUser(id);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Permanently delete this user? This action cannot be undone.')) return;
    await deleteUser(id);
    load();
  };

  const handleViewDetail = async (id) => {
    const { data } = await fetchUser(id);
    setDetail(data.data || data);
    setDetailOpen(true);
  };

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'name', headerName: 'Name', flex: 1, minWidth: 150 },
    { field: 'email', headerName: 'Email', flex: 1, minWidth: 200 },
    {
      field: 'role', headerName: 'Role', width: 120,
      renderCell: ({ value }) => <Chip label={value} size="small" color={value === 'super_admin' ? 'secondary' : value === 'admin' ? 'primary' : 'default'} variant="outlined" />,
    },
    {
      field: 'is_active', headerName: 'Status', width: 100,
      renderCell: ({ row }) => <Chip label={row.is_active !== false ? 'Active' : 'Suspended'} size="small" color={row.is_active !== false ? 'success' : 'error'} />,
    },
    { field: 'email_verified_at', headerName: 'Verified', width: 100, renderCell: ({ value }) => value ? 'Yes' : 'No' },
    {
      field: 'actions', headerName: 'Actions', width: 160, sortable: false,
      renderCell: ({ row }) => (
        <Box sx={{ display: 'flex', gap: 0.25 }}>
          <IconButton size="small" onClick={() => handleViewDetail(row.id)} title="View"><Visibility fontSize="small" /></IconButton>
          {row.is_active !== false ? (
            <IconButton size="small" color="warning" onClick={() => handleSuspend(row.id)} title="Suspend"><Block fontSize="small" /></IconButton>
          ) : (
            <IconButton size="small" color="success" onClick={() => handleUnsuspend(row.id)} title="Unsuspend"><CheckCircle fontSize="small" /></IconButton>
          )}
          <IconButton size="small" color="error" onClick={() => handleDelete(row.id)} title="Delete"><Delete fontSize="small" /></IconButton>
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader title="Users" subtitle="Manage user accounts and permissions">
        <TextField
          size="small" placeholder="Search users..."
          value={search} onChange={(e) => setSearch(e.target.value)}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }}
          sx={{ width: 280 }}
        />
      </PageHeader>

      <Box sx={{ height: 640, bgcolor: 'background.paper', borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
        <DataGrid
          rows={rows} columns={columns} loading={loading}
          paginationModel={paginationModel} onPaginationModelChange={setPaginationModel}
          rowCount={rowCount} paginationMode="server"
          pageSizeOptions={[10, 25, 50]}
          disableRowSelectionOnClick
          sx={{ border: 'none' }}
        />
      </Box>

      {/* User Detail Dialog */}
      <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>User Detail</DialogTitle>
        <DialogContent dividers>
          {detail && (
            <Grid container spacing={2} sx={{ pt: 0.5 }}>
              {[
                ['Name', detail.name],
                ['Email', detail.email],
                ['Phone', detail.phone_number],
                ['Role', detail.role],
                ['City', detail.profile?.city || '—'],
                ['Province', detail.profile?.province || '—'],
              ].map(([label, value]) => (
                <Grid item xs={6} key={label}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', fontSize: 10.5, letterSpacing: '0.05em' }}>{label}</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500, mt: 0.25 }}>{value || '—'}</Typography>
                </Grid>
              ))}
              {detail.stats && (
                <>
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" sx={{ mt: 1, color: 'text.primary', fontWeight: 600 }}>Statistics</Typography>
                  </Grid>
                  {[
                    ['Products', detail.stats?.total_products || 0],
                    ['Rentals', detail.stats?.total_rentals || 0],
                    ['Revenue', `$${detail.stats?.total_revenue || 0}`],
                    ['Avg Review', detail.stats?.avg_review || '—'],
                  ].map(([label, value]) => (
                    <Grid item xs={6} key={label}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', fontSize: 10.5, letterSpacing: '0.05em' }}>{label}</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500, mt: 0.25 }}>{value}</Typography>
                    </Grid>
                  ))}
                </>
              )}
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
