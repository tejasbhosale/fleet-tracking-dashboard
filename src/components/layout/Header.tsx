import { Box, Typography } from '@mui/material';
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded';

export function Header() {
  return (
    <Box
      component="header"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        mb: 2.5,
      }}
    >
      <Box
        sx={{
          width: 34,
          height: 34,
          borderRadius: 1.5,
          bgcolor: '#ecfdf5',
          border: '1px solid #bbf7d0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#16a34a',
          flexShrink: 0,
        }}
      >
        <LocalShippingRoundedIcon fontSize="small" />
      </Box>
      <Box>
        <Typography
          variant="h6"
          component="h1"
          sx={{
            fontWeight: 700,
            fontSize: '1.125rem',
            lineHeight: 1.25,
            color: 'text.primary',
          }}
        >
          Fleet Tracking Dashboard
        </Typography>
        <Typography
          variant="caption"
          sx={{ color: 'text.secondary', display: 'block', fontSize: '0.75rem' }}
        >
          Real-time vehicle monitoring • LogiNext Case Study
        </Typography>
      </Box>
    </Box>
  );
}
