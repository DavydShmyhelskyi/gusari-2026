import { useState } from 'react';
import { Box, Typography, Stack, Button, Switch, FormControlLabel, Chip } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import { useApp } from '../lib/store.jsx';
import CardsEditor from './CardsEditor.jsx';

// День 4 «Працьовитий»: перегортувані картки із завданнями (легкі/важкі).
// Клік по картці — перевертається й показує завдання.

const LEVELS = {
  easy: { label: 'Легке', color: '#2E9D5B', emoji: '🌱' },
  hard: { label: 'Важке', color: '#E8590C', emoji: '🔥' },
};

function withIds(list) {
  let max = list.reduce((m, c) => Math.max(m, c.id || 0), 0);
  return list.map((c) => (c.id ? c : { ...c, id: ++max }));
}

export default function CardsActivity({ day }) {
  const { role, updateDay, allowEditing } = useApp();
  const cards = withIds(day.cards || []);
  const [flipped, setFlipped] = useState({});
  const [allOpen, setAllOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);

  const toggle = (id) => setFlipped((f) => ({ ...f, [id]: !f[id] }));

  return (
    <Stack spacing={3} alignItems="center">
      <Typography variant="h5" sx={{ fontWeight: 800, textAlign: 'center' }}>
        Обери картку й виконай завдання 💪
      </Typography>

      <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" useFlexGap justifyContent="center">
        <FormControlLabel
          control={<Switch checked={allOpen} onChange={(e) => setAllOpen(e.target.checked)} />}
          label="Відкрити всі картки"
        />
        {role === 'mentor' && allowEditing && (
          <Button variant="outlined" color="info" startIcon={<EditIcon />} onClick={() => setEditorOpen(true)}>
            Редагувати картки
          </Button>
        )}
      </Stack>

      {cards.length === 0 ? (
        <Typography sx={{ color: 'text.secondary', py: 4 }}>Карток ще немає.</Typography>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(4, 1fr)' },
            gap: 2,
            width: '100%',
          }}
        >
          {cards.map((c) => {
            const lvl = LEVELS[c.level] || LEVELS.easy;
            const isFlipped = allOpen || !!flipped[c.id];
            return (
              <Box key={c.id} onClick={() => toggle(c.id)} sx={{ perspective: 1000, cursor: 'pointer', height: 200 }}>
                <Box
                  sx={{
                    position: 'relative',
                    width: '100%',
                    height: '100%',
                    transition: 'transform .5s',
                    transformStyle: 'preserve-3d',
                    transform: isFlipped ? 'rotateY(180deg)' : 'none',
                  }}
                >
                  {/* Лицьова сторона */}
                  <Box
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      backfaceVisibility: 'hidden',
                      borderRadius: 4,
                      display: 'grid',
                      placeItems: 'center',
                      p: 2,
                      textAlign: 'center',
                      color: 'white',
                      background: `linear-gradient(150deg, ${lvl.color}, ${lvl.color}cc)`,
                      boxShadow: 4,
                    }}
                  >
                    <Box>
                      <Typography sx={{ fontSize: '2.6rem', lineHeight: 1 }}>{lvl.emoji}</Typography>
                      <Typography sx={{ fontWeight: 900, fontSize: '1.2rem', mt: 0.5 }}>{lvl.label}</Typography>
                      <Typography sx={{ fontSize: '.8rem', opacity: 0.9, mt: 0.5 }}>Натисни, щоб відкрити</Typography>
                    </Box>
                  </Box>
                  {/* Зворотна сторона */}
                  <Box
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      backfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                      borderRadius: 4,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 1,
                      p: 1.5,
                      textAlign: 'center',
                      bgcolor: 'white',
                      border: `3px solid ${lvl.color}`,
                      boxShadow: 4,
                    }}
                  >
                    <Chip
                      size="small"
                      label={`${lvl.emoji} ${lvl.label}`}
                      sx={{ bgcolor: lvl.color, color: 'white', fontWeight: 800 }}
                    />
                    <Typography sx={{ fontWeight: 700, fontSize: '1rem', lineHeight: 1.3 }}>{c.text}</Typography>
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>
      )}

      {role === 'mentor' && allowEditing && (
        <CardsEditor open={editorOpen} onClose={() => setEditorOpen(false)} day={day} onSave={(items) => updateDay(day.id, { cards: items })} />
      )}
    </Stack>
  );
}
