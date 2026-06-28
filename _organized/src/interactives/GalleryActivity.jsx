import { useState, useEffect, useRef, useCallback } from 'react';
import { Box, Typography, Button, Stack, Card, CardActionArea, IconButton, Dialog } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CloseIcon from '@mui/icons-material/Close';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import SlideshowIcon from '@mui/icons-material/Slideshow';
import EditIcon from '@mui/icons-material/Edit';
import PhotoLibraryIcon from '@mui/icons-material/PhotoLibrary';
import { assetUrl } from '../lib/content.js';
import { useApp } from '../lib/store.jsx';
import GalleryEditor from './GalleryEditor.jsx';

// Нормалізувати елементи медіа до { id, src, caption }.
function normalize(media) {
  let max = 0;
  return (media || []).map((m, i) => {
    const o = typeof m === 'string' ? { src: m, caption: '' } : m;
    const id = o.id ?? ++max;
    max = Math.max(max, id);
    return { id, src: o.src, caption: o.caption || '' };
  });
}

// День 2 «Обери друга» (і фото Дня 3): перегляд усіх + показ на екран як презентація.
export default function GalleryActivity({ day }) {
  const { role, updateDay, allowEditing } = useApp();
  const items = normalize(day.media);
  const count = items.length;

  const [index, setIndex] = useState(null); // null = сітка; число = режим показу
  const [playing, setPlaying] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const present = index !== null;
  const presentRef = useRef(null);
  const touchX = useRef(null);

  const go = useCallback(
    (d) => setIndex((i) => (i === null ? i : (i + d + count) % count)),
    [count]
  );
  const close = useCallback(() => {
    setIndex(null);
    setPlaying(false);
  }, []);

  // Клавіатура: ← → Esc
  useEffect(() => {
    if (!present) return;
    function onKey(e) {
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'Escape') close();
      else if (e.key === ' ') setPlaying((p) => !p);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [present, go, close]);

  // Автопрогравання
  useEffect(() => {
    if (present && playing && count > 1) {
      const t = setInterval(() => go(1), 4000);
      return () => clearInterval(t);
    }
  }, [present, playing, count, go]);

  function startPresent(i = 0) {
    setIndex(i);
  }
  function toggleFullscreen() {
    const el = presentRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen?.();
    else el.requestFullscreen?.();
  }
  function saveEdits(media) {
    updateDay(day.id, { media });
  }

  // ── Порожньо ──
  if (count === 0) {
    return (
      <Stack spacing={2} alignItems="center" sx={{ py: 6, textAlign: 'center' }}>
        <PhotoLibraryIcon sx={{ fontSize: '4rem', color: 'primary.main' }} />
        <Typography variant="h5" sx={{ fontWeight: 800 }}>Фото ще не додані</Typography>
        <Typography sx={{ color: 'text.secondary' }}>
          {role === 'mentor' && allowEditing ? 'Натисни «Додати фото», щоб наповнити презентацію.' : 'Скоро тут зʼявляться фото 📷'}
        </Typography>
        {role === 'mentor' && allowEditing && (
          <Button variant="contained" size="large" startIcon={<EditIcon />} onClick={() => setEditorOpen(true)}>
            Додати фото
          </Button>
        )}
        {role === 'mentor' && allowEditing && <GalleryEditor open={editorOpen} onClose={() => setEditorOpen(false)} day={day} onSave={saveEdits} />}
      </Stack>
    );
  }

  return (
    <Stack spacing={3} alignItems="center">
      <Typography variant="h5" sx={{ fontWeight: 800, textAlign: 'center' }}>
        Переглянь усіх — і виводь на екран ✨
      </Typography>

      <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap justifyContent="center">
        <Button variant="contained" size="large" startIcon={<SlideshowIcon />} onClick={() => startPresent(0)} sx={{ fontSize: '1.2rem' }}>
          Почати презентацію
        </Button>
        {role === 'mentor' && allowEditing && (
          <Button variant="outlined" color="info" startIcon={<EditIcon />} onClick={() => setEditorOpen(true)}>
            Редагувати фото
          </Button>
        )}
      </Stack>

      {/* Сітка-перегляд усіх */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(4, 1fr)' },
          gap: 1.5,
          width: '100%',
        }}
      >
        {items.map((it, i) => (
          <Card key={it.id} elevation={3} sx={{ borderRadius: 3 }}>
            <CardActionArea onClick={() => startPresent(i)}>
              <Box sx={{ position: 'relative', pt: '75%' }}>
                <Box
                  component="img"
                  src={assetUrl(it.src)}
                  alt={it.caption || ''}
                  loading="lazy"
                  sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </Box>
            </CardActionArea>
          </Card>
        ))}
      </Box>

      {/* Режим показу (повноекранний) */}
      <Dialog fullScreen open={present} onClose={close} PaperProps={{ ref: presentRef, sx: { bgcolor: '#0E0E12' } }}>
        {present && (
          <Box
            sx={{ height: '100%', display: 'flex', flexDirection: 'column', color: 'white' }}
            onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              const dx = e.changedTouches[0].clientX - (touchX.current ?? 0);
              if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
            }}
          >
            {/* Верхня панель */}
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2, py: 1 }}>
              <Typography sx={{ fontWeight: 700 }}>{index + 1} / {count}</Typography>
              <Stack direction="row" spacing={0.5}>
                <IconButton onClick={() => setPlaying((p) => !p)} sx={{ color: 'white' }} title="Слайдшоу (пробіл)">
                  {playing ? <PauseIcon /> : <PlayArrowIcon />}
                </IconButton>
                <IconButton onClick={toggleFullscreen} sx={{ color: 'white' }} title="На весь екран">
                  <FullscreenIcon />
                </IconButton>
                <IconButton onClick={close} sx={{ color: 'white' }} title="Закрити (Esc)">
                  <CloseIcon />
                </IconButton>
              </Stack>
            </Stack>

            {/* Велике фото зі стрілками */}
            <Box sx={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, px: { xs: 0.5, md: 2 } }}>
              <IconButton onClick={() => go(-1)} sx={{ color: 'white', bgcolor: 'rgba(255,255,255,.1)' }} size="large">
                <ChevronLeftIcon fontSize="large" />
              </IconButton>
              <Box
                key={items[index].id}
                sx={{ flex: 1, minHeight: 0, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1, animation: 'fadeUp .3s ease both' }}
              >
                <Box
                  component="img"
                  src={assetUrl(items[index].src)}
                  alt=""
                  sx={{ maxWidth: '100%', maxHeight: '82%', objectFit: 'contain', borderRadius: 2, boxShadow: 8 }}
                />
                {items[index].caption && (
                  <Typography sx={{ fontSize: { xs: '1.1rem', md: '1.5rem' }, fontWeight: 700, textAlign: 'center', px: 2 }}>
                    {items[index].caption}
                  </Typography>
                )}
              </Box>
              <IconButton onClick={() => go(1)} sx={{ color: 'white', bgcolor: 'rgba(255,255,255,.1)' }} size="large">
                <ChevronRightIcon fontSize="large" />
              </IconButton>
            </Box>

            {/* Стрічка мініатюр */}
            <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', px: 2, py: 1.5 }}>
              {items.map((it, i) => (
                <Box
                  key={it.id}
                  component="img"
                  src={assetUrl(it.src)}
                  alt=""
                  onClick={() => setIndex(i)}
                  sx={{
                    height: 56,
                    width: 80,
                    objectFit: 'cover',
                    borderRadius: 1,
                    cursor: 'pointer',
                    flexShrink: 0,
                    opacity: i === index ? 1 : 0.5,
                    outline: i === index ? '3px solid white' : 'none',
                  }}
                />
              ))}
            </Box>
          </Box>
        )}
      </Dialog>

      {role === 'mentor' && allowEditing && <GalleryEditor open={editorOpen} onClose={() => setEditorOpen(false)} day={day} onSave={saveEdits} />}
    </Stack>
  );
}
