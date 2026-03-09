import { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, TextField, InputAdornment, Button, Chip, IconButton,
  Dialog, DialogTitle, DialogContent, DialogActions, Alert,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { Search, Block, CheckCircle, Delete, Visibility } from '@mui/icons-material';
import { fetchUsers, suspendUser, unsuspendUser, deleteUser, fetchUser } from '../api/admin';
import PageHeader from '../components/PageHeader';
import { useNotification } from '../components/NotificationProvider';

export default function UsersPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 25 });
  const [rowCount, setRowCount] = useState(0);
  const [detail, setDetail] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const { notify } = useNotification();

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
    try {
      await suspendUser(id, true);
      notify('User suspended successfully');
      load();
    } catch (e) {
      notify('Failed to suspend user', 'error');
    }
  };

  const handleUnsuspend = async (id) => {
    try {
      await unsuspendUser(id);
      notify('User unsuspended successfully');
      load();
    } catch (e) {
      notify('Failed to unsuspend user', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Permanently delete this user? This action cannot be undone.')) return;
    try {
      await deleteUser(id);
      notify('User deleted successfully');
      load();
    } catch (e) {
      notify('Failed to delete user', 'error');
    }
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
        <Box>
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
      <PageHeader
        title="Users"
        subtitle="Manage marketplace users and their accounts"
        action={
          <TextField
            size="small" placeholder="Search users..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }}
            sx={{ width: 300 }}
          />
        }
      />

      <Box sx={{ height: 640, bgcolor: 'background.paper', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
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
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Typography><strong>Name:</strong> {detail.name}</Typography>
              <Typography><strong>Email:</strong> {detail.email}</Typography>
              <Typography><strong>Phone:</strong> {detail.phone_number}</Typography>
              <Typography><strong>Role:</strong> {detail.role}</Typography>
              <Typography><strong>City:</strong> {detail.profile?.city || '—'}</Typography>
              <Typography><strong>Province:</strong> {detail.profile?.province || '—'}</Typography>
              {detail.stats && (
                <>
                  <Typography variant="h6" sx={{ mt: 1 }}>Stats</Typography>
                  <Typography><strong>Products:</strong> {detail.stats?.total_products || 0}</Typography>
                  <Typography><strong>Rentals:</strong> {detail.stats?.total_rentals || 0}</Typography>
                  <Typography><strong>Revenue:</strong> ${detail.stats?.total_revenue || 0}</Typography>
                  <Typography><strong>Avg Review:</strong> {detail.stats?.avg_review || '—'}</Typography>
                </>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
