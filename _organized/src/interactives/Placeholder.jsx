import { Box, Typography, Paper } from '@mui/material';
import ConstructionIcon from '@mui/icons-material/Construction';

// Тимчасова заглушка для інтерактивів, які ще будуються.
export default function Placeholder({ day }) {
  return (
    <Paper elevation={3} sx={{ p: { xs: 3, md: 5 }, borderRadius: 5, textAlign: 'center' }}>
      <ConstructionIcon sx={{ fontSize: '3.5rem', color: 'primary.main', animation: 'floaty 2s ease-in-out infinite' }} />
      <Typography variant="h5" sx={{ fontWeight: 900, mt: 1 }}>
        Інтерактив «{day.interactive}» — скоро
      </Typography>
      <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>Будуємо його наступним кроком.</Typography>
    </Paper>
  );
}
