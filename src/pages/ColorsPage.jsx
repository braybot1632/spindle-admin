import { Chip } from '@mui/material';
import CrudPage from '../components/CrudPage';
import { fetchColors, createColor, updateColor, deleteColor } from '../api/admin';

export default function ColorsPage() {
  return (
    <CrudPage
      title="Colors"
      subtitle="Define available color options for products"
      fetchFn={fetchColors}
      createFn={createColor}
      updateFn={updateColor}
      deleteFn={deleteColor}
      columns={[
        { field: 'name', headerName: 'Name', flex: 1, minWidth: 150 },
        {
          field: 'hex_code', headerName: 'Color', width: 150,
          renderCell: ({ value }) => (
            <Chip
              label={value || '—'}
              size="small"
              sx={{ bgcolor: value || '#ccc', color: '#fff', fontFamily: 'monospace', fontSize: 12 }}
            />
          ),
        },
        { field: 'slug', headerName: 'Slug', flex: 1, minWidth: 150 },
      ]}
      fields={[
        { name: 'name', label: 'Color Name' },
        { name: 'hex_code', label: 'Hex Code (e.g. #FF0000)' },
        { name: 'slug', label: 'Slug' },
      ]}
    />
  );
}
