import { useState, useEffect } from 'react';
import { Box, Tabs, Tab } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { fetchLetterSizes, fetchNumberSizes, fetchWaistSizes, fetchShoeSizes } from '../api/admin';
import PageHeader from '../components/PageHeader';

const sizeTypes = [
  { label: 'Letter', key: 'letter', fetchFn: fetchLetterSizes },
  { label: 'Number', key: 'number', fetchFn: fetchNumberSizes },
  { label: 'Waist', key: 'waist', fetchFn: fetchWaistSizes },
  { label: 'Shoe', key: 'shoe', fetchFn: fetchShoeSizes },
];

export default function SizesPage() {
  const [tab, setTab] = useState(0);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    sizeTypes[tab].fetchFn()
      .then(({ data }) => setRows(data.data || data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [tab]);

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'name', headerName: 'Name', flex: 1, minWidth: 100 },
    { field: 'display_name', headerName: 'Display Name', flex: 1, minWidth: 150 },
    { field: 'slug', headerName: 'Slug', flex: 1, minWidth: 100 },
  ];

  return (
    <Box>
      <PageHeader title="Sizes" subtitle="Browse size options by type" />

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        {sizeTypes.map((t) => <Tab key={t.key} label={t.label} />)}
      </Tabs>

      <Box sx={{ height: 480, bgcolor: 'background.paper', borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
        <DataGrid
          rows={rows} columns={columns} loading={loading}
          pageSizeOptions={[25, 50]}
          disableRowSelectionOnClick
          sx={{ border: 'none' }}
        />
      </Box>
    </Box>
  );
}
