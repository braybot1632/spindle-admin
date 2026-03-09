import { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, TextField, InputAdornment, Chip, IconButton, Button,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { Search, Flag, CheckCircle, Delete } from '@mui/icons-material';
import { fetchProducts, flagProduct, approveProduct, removeProduct } from '../api/admin';
import PageHeader from '../components/PageHeader';
import { useNotification } from '../components/NotificationProvider';

export default function ProductsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 25 });
  const [rowCount, setRowCount] = useState(0);
  const [flagDialog, setFlagDialog] = useState({ open: false, id: null });
  const [flagReason, setFlagReason] = useState('');
  const { notify } = useNotification();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await fetchProducts({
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

  const handleFlag = async () => {
    if (!flagReason.trim()) return;
    try {
      await flagProduct(flagDialog.id, flagReason);
      notify('Product flagged successfully');
      setFlagDialog({ open: false, id: null });
      setFlagReason('');
      load();
    } catch (e) {
      notify('Failed to flag product', 'error');
    }
  };

  const handleApprove = async (id) => {
    try {
      await approveProduct(id);
      notify('Product approved successfully');
      load();
    } catch (e) {
      notify('Failed to approve product', 'error');
    }
  };

  const handleRemove = async (id) => {
    if (!confirm('Remove this product?')) return;
    try {
      await removeProduct(id);
      notify('Product removed successfully');
      load();
    } catch (e) {
      notify('Failed to remove product', 'error');
    }
  };

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'title', headerName: 'Title', flex: 1, minWidth: 250 },
    {
      field: 'price', headerName: 'Price', width: 100,
      renderCell: ({ value }) => `$${parseFloat(value || 0).toFixed(2)}`,
    },
    {
      field: 'category', headerName: 'Category', width: 130,
      valueGetter: (params) => params?.name || '—',
    },
    {
      field: 'user', headerName: 'Owner', width: 150,
      valueGetter: (params) => params?.name || '—',
    },
    {
      field: 'is_available', headerName: 'Status', width: 110,
      renderCell: ({ row }) => (
        row.is_flagged ? <Chip label="Flagged" size="small" color="error" /> :
        row.is_available ? <Chip label="Active" size="small" color="success" /> :
        <Chip label="Unavailable" size="small" />
      ),
    },
    { field: 'views_count', headerName: 'Views', width: 80 },
    {
      field: 'actions', headerName: 'Actions', width: 140, sortable: false,
      renderCell: ({ row }) => (
        <Box>
          {row.is_flagged ? (
            <IconButton size="small" color="success" onClick={() => handleApprove(row.id)} title="Approve"><CheckCircle fontSize="small" /></IconButton>
          ) : (
            <IconButton size="small" color="warning" onClick={() => setFlagDialog({ open: true, id: row.id })} title="Flag"><Flag fontSize="small" /></IconButton>
          )}
          <IconButton size="small" color="error" onClick={() => handleRemove(row.id)} title="Remove"><Delete fontSize="small" /></IconButton>
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Products"
        subtitle="Manage product listings across the marketplace"
        action={
          <TextField
            size="small" placeholder="Search products..."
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

      {/* Flag Dialog */}
      <Dialog open={flagDialog.open} onClose={() => setFlagDialog({ open: false, id: null })} maxWidth="sm" fullWidth>
        <DialogTitle>Flag Product</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="Reason" multiline rows={3} value={flagReason} onChange={(e) => setFlagReason(e.target.value)} sx={{ mt: 1 }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFlagDialog({ open: false, id: null })}>Cancel</Button>
          <Button variant="contained" color="warning" onClick={handleFlag}>Flag</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
