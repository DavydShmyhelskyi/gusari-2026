import { Box, Typography, ToggleButtonGroup, ToggleButton, Container } from '@mui/material';
import ChildCareIcon from '@mui/icons-material/ChildCare';
import SchoolIcon from '@mui/icons-material/School';
import { useApp } from '../lib/store.jsx';

// Шапка з назвою табору та перемикачем ролі (Діти / Наставник).
export default function Header({ onRoleChange }) {
  const { role, camp } = useApp();

  return (
    <Box
      sx={{
        py: { xs: 2, md: 2.5 },
        background: 'linear-gradient(90deg, #FF6B35, #FF9D5C 55%, #FFC15E)',
        color: 'white',
        boxShadow: '0 6px 20px rgba(0,0,0,.12)',
      }}
    >
      <Container maxWidth="lg" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
          <Typography sx={{ fontSize: { xs: '2rem', md: '2.4rem' }, lineHeight: 1, animation: 'floaty 4s ease-in-out infinite' }}>🏇</Typography>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 900, lineHeight: 1 }}>
              {camp}
            </Typography>
            <Typography sx={{ opacity: 0.95, fontWeight: 600 }}>Подорож 5 країнами 🗺️</Typography>
          </Box>
        </Box>

        <ToggleButtonGroup
          value={role}
          exclusive
          onChange={(_, v) => v && onRoleChange(v)}
          sx={{
            bgcolor: 'rgba(255,255,255,.18)',
            borderRadius: 999,
            p: 0.5,
            '& .MuiToggleButton-root': {
              color: 'white',
              border: 'none',
              borderRadius: '999px !important',
              px: 2,
              fontWeight: 800,
              gap: 0.6,
            },
            '& .Mui-selected': { bgcolor: 'white !important', color: 'primary.main !important' },
          }}
        >
          <ToggleButton value="kids">
            <ChildCareIcon fontSize="small" /> Діти
          </ToggleButton>
          <ToggleButton value="mentor">
            <SchoolIcon fontSize="small" /> Наставник
          </ToggleButton>
        </ToggleButtonGroup>
      </Container>
    </Box>
  );
}
