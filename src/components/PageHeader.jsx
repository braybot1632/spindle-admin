import { Box, Typography, Breadcrumbs, Link as MuiLink } from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import { NavigateNext } from '@mui/icons-material';

const routeLabels = {
  '/': 'Dashboard',
  '/users': 'Users',
  '/products': 'Products',
  '/categories': 'Categories',
  '/brands': 'Brands',
  '/colors': 'Colors',
  '/sizes': 'Sizes',
  '/rentals': 'Rentals',
  '/disputes': 'Disputes',
  '/transactions': 'Transactions',
  '/revenue': 'Revenue',
};

export default function PageHeader({ title, subtitle, action }) {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <Box sx={{ mb: 3 }}>
      {!isHome && (
        <Breadcrumbs
          separator={<NavigateNext fontSize="small" />}
          sx={{ mb: 1, '& .MuiBreadcrumbs-separator': { mx: 0.5 } }}
        >
          <MuiLink
            component={Link}
            to="/"
            underline="hover"
            color="text.secondary"
            sx={{ fontSize: 13 }}
          >
            Dashboard
          </MuiLink>
          <Typography color="text.primary" sx={{ fontSize: 13, fontWeight: 500 }}>
            {routeLabels[location.pathname] || title}
          </Typography>
        </Breadcrumbs>
      )}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4">{title}</Typography>
          {subtitle && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        {action && <Box>{action}</Box>}
      </Box>
    </Box>
  );
}
