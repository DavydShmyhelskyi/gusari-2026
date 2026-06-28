import { useState } from 'react';
import { Box, Container, Typography, Card, CardActionArea, Chip, Button, TextField, Stack } from '@mui/material';
import LockIcon from '@mui/icons-material/Lock';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import { useApp } from '../lib/store.jsx';
import { flagUrl } from '../lib/content.js';
import { isDateUnlocked, prettyDate } from '../lib/dates.js';
import NotesDialog from './NotesDialog.jsx';

// Карта подорожі: 5 країн як зупинки на звивистій дорозі.
export default function TravelMap({ onSelectDay }) {
  const { days, isDayUnlocked, role, overviewNote, notesDriveUrl, startDate, setStartDate } = useApp();
  const nextDay = days.find((d) => !isDateUnlocked(d.unlockDate)); // найближча майбутня зупинка
  const [overviewOpen, setOverviewOpen] = useState(false);

  return (
    <Container maxWidth="md" sx={{ py: { xs: 3, md: 5 } }}>
      <Box sx={{ textAlign: 'center', mb: { xs: 3, md: 4 } }}>
        <Typography variant="h3" sx={{ fontWeight: 900 }}>
          Наш маршрут
        </Typography>
        <Typography sx={{ color: 'text.secondary', mt: 0.5, fontSize: '1.1rem' }}>
          {role === 'mentor'
            ? 'Режим наставника: усі дні відкриті.'
            : 'Кожен день відкривається у свою дату. Можна відкрити раніше — за паролем 🔒'}
        </Typography>
        {role === 'mentor' && (
          <Stack direction="row" spacing={2} alignItems="center" justifyContent="center" flexWrap="wrap" useFlexGap sx={{ mt: 2 }}>
            <TextField
              type="date"
              label="Дата Дня 1"
              size="small"
              value={startDate}
              onChange={(e) => e.target.value && setStartDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              sx={{ bgcolor: 'white', borderRadius: 1 }}
            />
            {overviewNote && (
              <Button variant="outlined" color="secondary" startIcon={<MenuBookIcon />} onClick={() => setOverviewOpen(true)} sx={{ fontWeight: 800 }}>
                Загальний план табору
              </Button>
            )}
          </Stack>
        )}
      </Box>

      <Box sx={{ position: 'relative' }}>
        {/* дорога (вертикальна пунктирна лінія позаду) */}
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: { xs: 30, md: '50%' },
            transform: 'translateX(-50%)',
            borderLeft: '4px dashed',
            borderColor: 'rgba(255,107,53,.35)',
            zIndex: 0,
          }}
        />

        <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: { xs: 2.5, md: 3 } }}>
          {/* старт */}
          <RouteMarker emoji="🚩" label="Старт" align="center" />

          {days.map((day, i) => {
            const unlocked = isDayUnlocked(day);
            const isNext = nextDay && nextDay.id === day.id;
            return (
              <Stop
                key={day.id}
                day={day}
                index={i}
                unlocked={unlocked}
                highlight={isNext && !unlocked}
                onClick={() => onSelectDay(day)}
              />
            );
          })}

          {/* фініш */}
          <RouteMarker emoji="🎉" label="Фініш" align="center" />
        </Box>
      </Box>

      <NotesDialog
        open={overviewOpen}
        onClose={() => setOverviewOpen(false)}
        title="Загальний план табору"
        tabs={[{ label: 'План табору', path: overviewNote }]}
        links={notesDriveUrl ? [{ label: 'Конспекти (Drive)', url: notesDriveUrl }] : []}
      />
    </Container>
  );
}

function RouteMarker({ emoji, label }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: { xs: 'flex-start', md: 'center' }, pl: { xs: '6px', md: 0 } }}>
      <Box
        sx={{
          width: 54,
          height: 54,
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          fontSize: '1.6rem',
          bgcolor: 'white',
          boxShadow: 3,
          border: '3px solid',
          borderColor: 'rgba(255,107,53,.5)',
        }}
      >
        {emoji}
      </Box>
      <Typography sx={{ fontWeight: 800, color: 'text.secondary', mt: 0.5 }}>{label}</Typography>
    </Box>
  );
}

function Stop({ day, index, unlocked, highlight, onClick }) {
  const even = index % 2 === 0;
  const GREY = '#9AA0A6';

  // Закритий день — повністю сірий, без прапора й назви (щоб не спойлерити країну).
  const node = (
    <Box sx={{ display: 'grid', placeItems: 'center' }}>
      <Box
        sx={{
          width: { xs: 56, md: 72 },
          height: { xs: 56, md: 72 },
          borderRadius: '50%',
          overflow: 'hidden',
          border: '4px solid',
          borderColor: unlocked ? day.accent : '#C4C7CC',
          boxShadow: 4,
          bgcolor: unlocked ? 'white' : '#D7DADF',
          display: 'grid',
          placeItems: 'center',
          animation: highlight ? 'pulseRing 1.8s ease-out infinite' : 'none',
        }}
      >
        {unlocked ? (
          <Box
            component="img"
            src={flagUrl(day.code)}
            alt={day.country}
            sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <Typography sx={{ fontWeight: 900, fontSize: { xs: '1.6rem', md: '2rem' }, color: '#7A7F87' }}>?</Typography>
        )}
      </Box>
    </Box>
  );

  const card = (
    <Card
      elevation={unlocked ? 6 : 1}
      sx={{
        animation: 'fadeUp .5s ease both',
        animationDelay: `${index * 0.08}s`,
        bgcolor: unlocked ? 'white' : '#F1F2F4',
        border: unlocked ? `2px solid ${day.accent}33` : '2px solid #E3E5E8',
      }}
    >
      <CardActionArea onClick={onClick} sx={{ p: { xs: 1.8, md: 2.2 }, transition: 'transform .2s', '&:hover': { transform: 'scale(1.02)' } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
          <Box sx={{ textAlign: even ? { md: 'right', xs: 'left' } : 'left', flex: 1 }}>
            <Typography sx={{ fontWeight: 800, color: unlocked ? day.accent : GREY, fontSize: '.85rem', letterSpacing: '.04em' }}>
              ДЕНЬ {day.id} · {prettyDate(day.unlockDate)}
            </Typography>
            {unlocked ? (
              <>
                <Typography variant="h5" sx={{ fontWeight: 900, lineHeight: 1.1 }}>
                  {day.country}
                </Typography>
                <Chip size="small" label={day.trait} sx={{ mt: 0.6, fontWeight: 700, bgcolor: `${day.accent}22`, color: 'text.primary' }} />
              </>
            ) : (
              <>
                <Typography variant="h5" sx={{ fontWeight: 900, lineHeight: 1.1, color: GREY, letterSpacing: '.18em' }}>
                  ? ? ?
                </Typography>
                <Chip size="small" label="Закрито" sx={{ mt: 0.6, fontWeight: 700, bgcolor: '#E3E5E8', color: '#7A7F87' }} />
              </>
            )}
          </Box>
          {unlocked ? <ArrowForwardIcon sx={{ color: day.accent }} /> : <LockIcon sx={{ color: GREY }} />}
        </Box>
      </CardActionArea>
    </Card>
  );

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '60px 1fr', md: '1fr 80px 1fr' },
        alignItems: 'center',
        columnGap: { xs: 1.5, md: 2 },
      }}
    >
      {/* desktop: card ліворуч для парних, праворуч для непарних */}
      <Box sx={{ display: { xs: 'none', md: 'flex' }, justifyContent: 'flex-end' }}>{even ? card : null}</Box>
      <Box sx={{ gridColumn: { xs: '1', md: 'auto' } }}>{node}</Box>
      <Box sx={{ display: { xs: 'none', md: 'block' } }}>{even ? null : card}</Box>
      {/* mobile: картка завжди праворуч від вузла */}
      <Box sx={{ display: { xs: 'block', md: 'none' } }}>{card}</Box>
    </Box>
  );
}
