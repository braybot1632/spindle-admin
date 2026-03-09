import { useState, useEffect, useCallback } from 'react';
import { Box, Typography, Chip } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { fetchTransactions } from '../api/admin';
import PageHeader from '../components/PageHeader';

export default function TransactionsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 25 });
  const [rowCount, setRowCount] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await fetchTransactions({ page: paginationModel.page + 1, per_page: paginationModel.pageSize });
      setRows(data.data || []);
      setRowCount(data.meta?.total || 0);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [paginationModel]);

  useEffect(() => { load(); }, [load]);

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'type', headerName: 'Type', width: 120 },
    { field: 'amount', headerName: 'Amount', width: 110, renderCell: ({ value }) => `$${parseFloat(value || 0).toFixed(2)}` },
    {
      field: 'status', headerName: 'Status', width: 120,
      renderCell: ({ value }) => <Chip label={value} size="small" color={value === 'completed' ? 'success' : value === 'refunded' ? 'error' : 'default'} />,
    },
    { field: 'payer', headerName: 'Payer', flex: 1, minWidth: 150, valueGetter: (params) => params?.name || '—' },
    { field: 'payee', headerName: 'Payee', flex: 1, minWidth: 150, valueGetter: (params) => params?.name || '—' },
    { field: 'created_at', headerName: 'Date', width: 160, renderCell: ({ value }) => value ? new Date(value).toLocaleDateString() : '—' },
  ];

  return (
    <Box>
      <PageHeader title="Transactions" subtitle="View payment history and transaction records" />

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
    </Box>
  );
}
