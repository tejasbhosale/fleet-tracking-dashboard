import { Box, Typography } from '@mui/material';

export function Header() {
  return (
    <Box
      component="header"
      sx={{ px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}
    >
      <Typography
        variant="h6"
        component="h1"
        sx={{ fontWeight: 700, fontSize: '1.125rem', lineHeight: 1.4 }}
      >
        <span aria-hidden="true">🚛</span> Fleet Tracking Dashboard
      </Typography>
      <Typography
        variant="caption"
        sx={{ color: 'text.secondary', display: 'block', fontSize: '0.75rem' }}
      >
        Real-time vehicle monitoring • LogiNext Case Study
      </Typography>
    </Box>
  );
}
