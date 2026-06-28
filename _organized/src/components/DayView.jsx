import { useState } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { Box, Container, Stack, Typography, Button, Chip } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import { makeDayTheme } from '../theme.js';
import { flagUrl } from '../lib/content.js';
import { useApp } from '../lib/store.jsx';
import { INTERACTIVES } from '../interactives/registry.js';
import Placeholder from '../interactives/Placeholder.jsx';
import VideoSection from '../interactives/VideoSection.jsx';
import NotesDialog from './NotesDialog.jsx';

// Екран одного дня: герой у кольорах країни + інтерактив із реєстру.
export default function DayView({ day, onBack }) {
  const { role, notesDriveUrl } = useApp();
  const dayTheme = makeDayTheme(day.accent, day.accent2);
  const Interactive = INTERACTIVES[day.interactive] || Placeholder;
  const [notesOpen, setNotesOpen] = useState(false);

  const noteTabs = [
    { label: 'Конспект', path: day.notes },
    day.notesAlt && { label: 'План заняття', path: day.notesAlt },
    day.extraNotes && { label: 'Додатково', path: day.extraNotes },
  ].filter(Boolean);
  const noteLinks = [
    day.materialsUrl && { label: 'Матеріали дня (Drive)', url: day.materialsUrl },
    notesDriveUrl && { label: 'Усі конспекти (Drive)', url: notesDriveUrl },
  ].filter(Boolean);

  return (
    <ThemeProvider theme={dayTheme}>
      {/* Герой у кольорах країни */}
      <Box
        sx={{
          background: `linear-gradient(135deg, ${day.accent}, ${day.accent2})`,
          color: 'white',
          pt: 2,
          pb: { xs: 5, md: 7 },
          position: 'relative',
        }}
      >
        <Container maxWidth="md">
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Button onClick={onBack} startIcon={<ArrowBackIcon />} sx={{ color: 'white', fontWeight: 800 }}>
              До карти
            </Button>
            {role === 'mentor' && (
              <Button onClick={() => setNotesOpen(true)} startIcon={<MenuBookIcon />} sx={{ color: 'white', fontWeight: 800, bgcolor: 'rgba(255,255,255,.22)', '&:hover': { bgcolor: 'rgba(255,255,255,.32)' } }}>
                Конспект
              </Button>
            )}
          </Stack>
          <Box sx={{ textAlign: 'center', mt: 1, animation: 'fadeUp .5s ease both' }}>
            <Box
              component="img"
              src={flagUrl(day.code)}
              alt={day.country}
              sx={{ width: 110, borderRadius: 2, boxShadow: 4, animation: 'floaty 4s ease-in-out infinite' }}
            />
            <Typography variant="overline" sx={{ display: 'block', mt: 1, fontWeight: 800, opacity: 0.9 }}>
              День {day.id}
            </Typography>
            <Typography variant="h2" sx={{ fontWeight: 900, lineHeight: 1 }}>
              {day.country}
            </Typography>
            <Chip
              label={day.trait}
              sx={{ mt: 1.5, fontWeight: 800, fontSize: '1.05rem', height: 40, px: 1, bgcolor: 'rgba(255,255,255,.25)', color: 'white' }}
            />
          </Box>
        </Container>
      </Box>

      {/* Тіло дня — інтерактив + відео (якщо є) */}
      <Container maxWidth="md" sx={{ py: { xs: 3, md: 5 } }}>
        <Interactive day={day} />
        <VideoSection videos={day.video} />
      </Container>

      {role === 'mentor' && (
        <NotesDialog open={notesOpen} onClose={() => setNotesOpen(false)} title={`Конспект — ${day.country}`} tabs={noteTabs} links={noteLinks} />
      )}
    </ThemeProvider>
  );
}
