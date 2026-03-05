import { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, List, ListItem, ListItemIcon, ListItemText, Typography, Alert } from '@mui/material';
import { Key } from '@mui/icons-material';

export default function CredentialGuard() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState({ message: '', missing: [] });

  useEffect(() => {
    function handler(e) {
      setData(e.detail);
      setOpen(true);
    }
    window.addEventListener('missing-credentials', handler);
    return () => window.removeEventListener('missing-credentials', handler);
  }, []);

  return (
    <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Key color="warning" /> Setup Required
      </DialogTitle>
      <DialogContent>
        <Alert severity="warning" sx={{ mb: 2 }}>{data.message}</Alert>
        <List dense>
          {data.missing?.map((item) => (
            <ListItem key={item.service}>
              <ListItemIcon><Key color="warning" /></ListItemIcon>
              <ListItemText
                primary={item.service}
                secondary={<>{item.hint}<br /><Typography variant="caption" color="text.disabled">Env var: <code>{item.credential}</code></Typography></>}
              />
            </ListItem>
          ))}
        </List>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setOpen(false)} variant="contained">Got it</Button>
      </DialogActions>
    </Dialog>
  );
}
