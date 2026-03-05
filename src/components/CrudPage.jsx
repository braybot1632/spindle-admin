import { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Button, IconButton, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { Add, Edit, Delete } from '@mui/icons-material';

/**
 * Reusable CRUD page for simple entities (categories, brands, colors, etc.)
 * Props:
 *   title: string
 *   fetchFn: () => Promise  — returns { data: { data: [] } }
 *   createFn: (data) => Promise
 *   updateFn: (id, data) => Promise
 *   deleteFn: (id) => Promise
 *   columns: DataGrid column defs (without actions)
 *   fields: [{ name, label, type? }] — form fields for create/edit dialog
 */
export default function CrudPage({ title, fetchFn, createFn, updateFn, deleteFn, columns: extraColumns = [], fields = [] }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await fetchFn();
      setRows(data.data || data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [fetchFn]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(fields.reduce((acc, f) => ({ ...acc, [f.name]: '' }), {}));
    setDialogOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm(fields.reduce((acc, f) => ({ ...acc, [f.name]: row[f.name] || '' }), {}));
    setDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editing) {
        await updateFn(editing.id, form);
      } else {
        await createFn(form);
      }
      setDialogOpen(false);
      load();
    } catch (e) {
      console.error(e);
      alert(e.response?.data?.message || 'Failed to save');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm(`Delete this ${title.toLowerCase().slice(0, -1)}?`)) return;
    try {
      await deleteFn(id);
      load();
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to delete');
    }
  };

  const allColumns = [
    { field: 'id', headerName: 'ID', width: 70 },
    ...extraColumns,
    {
      field: 'actions', headerName: 'Actions', width: 120, sortable: false,
      renderCell: ({ row }) => (
        <Box>
          <IconButton size="small" onClick={() => openEdit(row)}><Edit fontSize="small" /></IconButton>
          <IconButton size="small" color="error" onClick={() => handleDelete(row.id)}><Delete fontSize="small" /></IconButton>
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">{title}</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={openCreate}>
          Add {title.slice(0, -1)}
        </Button>
      </Box>

      <Box sx={{ height: 540, bgcolor: 'background.paper', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
        <DataGrid
          rows={rows} columns={allColumns} loading={loading}
          pageSizeOptions={[10, 25, 50]}
          disableRowSelectionOnClick
          sx={{ border: 'none' }}
        />
      </Box>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? 'Edit' : 'Create'} {title.slice(0, -1)}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            {fields.map((f) => (
              <TextField
                key={f.name}
                label={f.label}
                type={f.type || 'text'}
                value={form[f.name] || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, [f.name]: e.target.value }))}
                fullWidth
              />
            ))}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>{editing ? 'Update' : 'Create'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
