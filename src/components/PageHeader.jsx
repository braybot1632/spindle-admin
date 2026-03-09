import { Box, Typography } from '@mui/material';

export default function PageHeader({ title, subtitle, children }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
      <Box>
        <Typography variant="h4">{title}</Typography>
        {subtitle && <Typography variant="subtitle2" sx={{ mt: 0.5 }}>{subtitle}</Typography>}
      </Box>
      {children && <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>{children}</Box>}
    </Box>
  );
}
