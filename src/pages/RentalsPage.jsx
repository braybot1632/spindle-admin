import { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Chip, IconButton, Grid,
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { Visibility } from '@mui/icons-material';
import { fetchRentals, fetchRental } from '../api/admin';
import PageHeader from '../components/PageHeader';

const statusColors = {
  active: 'info', completed: 'success', cancelled: 'default', disputed: 'error', pending: 'warning',
};

export default function RentalsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 25 });
  const [rowCount, setRowCount] = useState(0);
  const [detail, setDetail] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await fetchRentals({ page: paginationModel.page + 1, per_page: paginationModel.pageSize });
      setRows(data.data || []);
      setRowCount(data.meta?.total || 0);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [paginationModel]);

  useEffect(() => { load(); }, [load]);

  const handleViewDetail = async (id) => {
    const { data } = await fetchRental(id);
    setDetail(data.data || data);
    setDetailOpen(true);
  };

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'product', headerName: 'Product', flex: 1, minWidth: 200, valueGetter: (params) => params?.title || '—' },
    { field: 'renter', headerName: 'Renter', width: 150, valueGetter: (params) => params?.name || '—' },
    { field: 'owner', headerName: 'Owner', width: 150, valueGetter: (params) => params?.name || '—' },
    {
      field: 'status', headerName: 'Status', width: 120,
      renderCell: ({ row }) => <Chip label={row.status?.name || row.status} size="small" color={statusColors[row.status?.slug || row.status] || 'default'} />,
    },
    { field: 'total_price', headerName: 'Total', width: 100, renderCell: ({ value }) => `$${parseFloat(value || 0).toFixed(2)}` },
    { field: 'start_date', headerName: 'Start', width: 110 },
    { field: 'end_date', headerName: 'End', width: 110 },
    {
      field: 'actions', headerName: '', width: 60, sortable: false,
      renderCell: ({ row }) => <IconButton size="small" onClick={() => handleViewDetail(row.id)}><Visibility fontSize="small" /></IconButton>,
    },
  ];

  return (
    <Box>
      <PageHeader title="Rentals" subtitle="Track and manage rental transactions" />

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

      <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Rental #{detail?.id}</DialogTitle>
        <DialogContent dividers>
          {detail && (
            <Grid container spacing={2} sx={{ pt: 0.5 }}>
              {[
                ['Product', detail.product?.title],
                ['Status', detail.status?.name || detail.status],
                ['Renter', detail.renter?.name],
                ['Owner', detail.owner?.name],
                ['Dates', `${detail.start_date} — ${detail.end_date}`],
                ['Total', `$${detail.total_price}`],
                ['Platform Fee', `$${detail.platform_fee || '—'}`],
                ['Disputed', detail.is_disputed ? 'Yes' : 'No'],
              ].map(([label, value]) => (
                <Grid item xs={6} key={label}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', fontSize: 10.5, letterSpacing: '0.05em' }}>{label}</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500, mt: 0.25 }}>{value || '—'}</Typography>
                </Grid>
              ))}
            </Grid>
          )}
        </DialogContent>
        <DialogActions><Button onClick={() => setDetailOpen(false)}>Close</Button></DialogActions>
      </Dialog>
    </Box>
  );
}
