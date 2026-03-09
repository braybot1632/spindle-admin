import { useState, useEffect, useCallback } from 'react';
import { Box, Typography, Chip, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Stack } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { fetchDisputes, resolveDispute } from '../api/admin';
import PageHeader from '../components/PageHeader';
import { useNotification } from '../components/NotificationProvider';

const statusColor = { open: 'warning', resolved: 'success', escalated: 'error' };
const resolutions = ['refund_buyer', 'side_with_seller', 'partial_refund', 'dismiss'];
const statusFilters = ['all', 'open', 'resolved', 'escalated'];

export default function DisputesPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 25 });
  const [rowCount, setRowCount] = useState(0);
  const [resolveDialog, setResolveDialog] = useState(null);
  const [resolution, setResolution] = useState('');
  const [notes, setNotes] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const { notify } = useNotification();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: paginationModel.page + 1, per_page: paginationModel.pageSize };
      if (statusFilter !== 'all') params.status = statusFilter;
      const { data } = await fetchDisputes(params);
      setRows(data.data || []);
      setRowCount(data.meta?.total || 0);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [paginationModel, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const handleResolve = async () => {
    if (!resolveDialog || !resolution) return;
    try {
      await resolveDispute(resolveDialog.id, { resolution, admin_notes: notes });
      notify('Dispute resolved successfully');
      setResolveDialog(null);
      setResolution('');
      setNotes('');
      load();
    } catch (e) {
      notify('Failed to resolve dispute', 'error');
    }
  };

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'reason', headerName: 'Reason', flex: 1, minWidth: 200 },
    {
      field: 'status', headerName: 'Status', width: 120,
      renderCell: ({ value }) => <Chip label={value} size="small" color={statusColor[value] || 'default'} />,
    },
    { field: 'reporter', headerName: 'Reporter', width: 150, valueGetter: (params) => params?.name || '—' },
    { field: 'rental_id', headerName: 'Rental', width: 90 },
    { field: 'created_at', headerName: 'Filed', width: 140, renderCell: ({ value }) => value ? new Date(value).toLocaleDateString() : '—' },
    {
      field: 'actions', headerName: '', width: 120, sortable: false,
      renderCell: ({ row }) => row.status === 'open' ? (
        <Button size="small" variant="outlined" onClick={() => setResolveDialog(row)}>Resolve</Button>
      ) : null,
    },
  ];

  return (
    <Box>
      <PageHeader title="Disputes" subtitle="Review and resolve marketplace disputes" />

      <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
        {statusFilters.map((s) => (
          <Chip
            key={s}
            label={s.charAt(0).toUpperCase() + s.slice(1)}
            variant={statusFilter === s ? 'filled' : 'outlined'}
            color={statusFilter === s ? (statusColor[s] || 'primary') : 'default'}
            onClick={() => { setStatusFilter(s); setPaginationModel((p) => ({ ...p, page: 0 })); }}
            sx={{ cursor: 'pointer' }}
          />
        ))}
      </Stack>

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

      <Dialog open={!!resolveDialog} onClose={() => setResolveDialog(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Resolve Dispute #{resolveDialog?.id}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '16px !important' }}>
          <Typography variant="body2" color="text.secondary">{resolveDialog?.reason}</Typography>
          <TextField select label="Resolution" value={resolution} onChange={(e) => setResolution(e.target.value)} fullWidth>
            {resolutions.map((r) => <MenuItem key={r} value={r}>{r.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</MenuItem>)}
          </TextField>
          <TextField label="Admin Notes" value={notes} onChange={(e) => setNotes(e.target.value)} multiline rows={3} fullWidth />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResolveDialog(null)}>Cancel</Button>
          <Button variant="contained" onClick={handleResolve} disabled={!resolution}>Resolve</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
