import { Box, Typography } from '@mui/material';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';

export function Header() {
  return (
    <Box
      component="header"
      sx={{ px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}
    >
      <Typography
        variant="h6"
        component="h1"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          fontWeight: 700,
          fontSize: '1.125rem',
          lineHeight: 1.4,
        }}
      >
        <LocalShippingOutlinedIcon
          aria-hidden="true"
          sx={{ fontSize: 20, color: 'text.primary' }}
        />
        Fleet Tracking Dashboard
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
