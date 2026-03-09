import { useState, useEffect, useCallback } from 'react';
import { Box, Typography, Chip, Stack } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { fetchTransactions } from '../api/admin';
import PageHeader from '../components/PageHeader';

const statusFilters = ['all', 'completed', 'pending', 'refunded'];
const statusColorMap = { completed: 'success', refunded: 'error', pending: 'warning' };

export default function TransactionsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 25 });
  const [rowCount, setRowCount] = useState(0);
  const [statusFilter, setStatusFilter] = useState('all');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: paginationModel.page + 1, per_page: paginationModel.pageSize };
      if (statusFilter !== 'all') params.status = statusFilter;
      const { data } = await fetchTransactions(params);
      setRows(data.data || []);
      setRowCount(data.meta?.total || 0);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [paginationModel, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'type', headerName: 'Type', width: 120 },
    { field: 'amount', headerName: 'Amount', width: 110, renderCell: ({ value }) => `$${parseFloat(value || 0).toFixed(2)}` },
    {
      field: 'status', headerName: 'Status', width: 120,
      renderCell: ({ value }) => <Chip label={value} size="small" color={statusColorMap[value] || 'default'} />,
    },
    { field: 'payer', headerName: 'Payer', flex: 1, minWidth: 150, valueGetter: (params) => params?.name || '—' },
    { field: 'payee', headerName: 'Payee', flex: 1, minWidth: 150, valueGetter: (params) => params?.name || '—' },
    { field: 'created_at', headerName: 'Date', width: 160, renderCell: ({ value }) => value ? new Date(value).toLocaleDateString() : '—' },
  ];

  return (
    <Box>
      <PageHeader title="Transactions" subtitle="View all marketplace transactions" />

      <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
        {statusFilters.map((s) => (
          <Chip
            key={s}
            label={s.charAt(0).toUpperCase() + s.slice(1)}
            variant={statusFilter === s ? 'filled' : 'outlined'}
            color={statusFilter === s ? (statusColorMap[s] || 'primary') : 'default'}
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
    </Box>
  );
}
