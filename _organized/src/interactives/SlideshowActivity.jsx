import { useState, useEffect, useRef, useCallback } from 'react';
import { Box, Typography, Stack, IconButton, Button } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import EditIcon from '@mui/icons-material/Edit';
import PhotoLibraryIcon from '@mui/icons-material/PhotoLibrary';
import { assetUrl } from '../lib/content.js';
import { useApp } from '../lib/store.jsx';
import GalleryEditor from './GalleryEditor.jsx';

function normalize(media) {
  let max = 0;
  return (media || []).map((m) => {
    const o = typeof m === 'string' ? { src: m, caption: '' } : m;
    const id = o.id ?? ++max;
    max = Math.max(max, id);
    return { id, src: o.src, caption: o.caption || '' };
  });
}

// День 5 «Особливий»: слайдшоу на весь екран із плавними переходами, стрілки/свайп/клавіатура.
export default function SlideshowActivity({ day }) {
  const { role, updateDay, allowEditing } = useApp();
  const items = normalize(day.media);
  const count = items.length;

  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const stageRef = useRef(null);
  const touchX = useRef(null);

  const go = useCallback((d) => setI((x) => (count ? (x + d + count) % count : 0)), [count]);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === ' ') setPlaying((p) => !p);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  useEffect(() => {
    if (playing && count > 1) {
      const t = setInterval(() => go(1), 4000);
      return () => clearInterval(t);
    }
  }, [playing, count, go]);

  function toggleFullscreen() {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen?.();
    else el.requestFullscreen?.();
  }

  if (count === 0) {
    return (
      <Stack spacing={2} alignItems="center" sx={{ py: 6, textAlign: 'center' }}>
        <PhotoLibraryIcon sx={{ fontSize: '4rem', color: 'primary.main' }} />
        <Typography variant="h5" sx={{ fontWeight: 800 }}>Фото ще не додані</Typography>
        {role === 'mentor' && allowEditing && (
          <Button variant="contained" size="large" startIcon={<EditIcon />} onClick={() => setEditorOpen(true)}>
            Додати фото
          </Button>
        )}
        {role === 'mentor' && allowEditing && <GalleryEditor open={editorOpen} onClose={() => setEditorOpen(false)} day={day} onSave={(media) => updateDay(day.id, { media })} />}
      </Stack>
    );
  }

  const cur = items[i];

  return (
    <Stack spacing={2.5} alignItems="center">
      <Typography variant="h5" sx={{ fontWeight: 800, textAlign: 'center' }}>
        Кожен — особливий ✨
      </Typography>

      {role === 'mentor' && allowEditing && (
        <Button variant="outlined" color="info" startIcon={<EditIcon />} onClick={() => setEditorOpen(true)}>
          Редагувати фото
        </Button>
      )}

      {/* Сцена слайдшоу */}
      <Box
        ref={stageRef}
        sx={{
          position: 'relative',
          width: '100%',
          maxWidth: 960,
          aspectRatio: '16 / 10',
          bgcolor: '#0E0E12',
          borderRadius: 4,
          overflow: 'hidden',
          boxShadow: 6,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - (touchX.current ?? 0);
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        }}
      >
        <Box
          key={cur.id}
          component="img"
          src={assetUrl(cur.src)}
          alt={cur.caption || ''}
          sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', animation: 'fadeUp .4s ease both' }}
        />

        {/* Підпис */}
        {cur.caption && (
          <Box sx={{ position: 'absolute', left: 0, right: 0, bottom: 0, p: 2, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,.65))' }}>
            <Typography sx={{ color: 'white', fontWeight: 800, textAlign: 'center', fontSize: { xs: '1.1rem', md: '1.5rem' } }}>
              {cur.caption}
            </Typography>
          </Box>
        )}

        {/* Стрілки */}
        {count > 1 && (
          <>
            <IconButton onClick={() => go(-1)} sx={{ position: 'absolute', left: 8, color: 'white', bgcolor: 'rgba(0,0,0,.3)' }} size="large">
              <ChevronLeftIcon fontSize="large" />
            </IconButton>
            <IconButton onClick={() => go(1)} sx={{ position: 'absolute', right: 8, color: 'white', bgcolor: 'rgba(0,0,0,.3)' }} size="large">
              <ChevronRightIcon fontSize="large" />
            </IconButton>
          </>
        )}

        {/* Верхні кнопки */}
        <Stack direction="row" sx={{ position: 'absolute', top: 6, right: 6 }}>
          {count > 1 && (
            <IconButton onClick={() => setPlaying((p) => !p)} sx={{ color: 'white', bgcolor: 'rgba(0,0,0,.3)', mr: 0.5 }} title="Слайдшоу (пробіл)">
              {playing ? <PauseIcon /> : <PlayArrowIcon />}
            </IconButton>
          )}
          <IconButton onClick={toggleFullscreen} sx={{ color: 'white', bgcolor: 'rgba(0,0,0,.3)' }} title="На весь екран">
            <FullscreenIcon />
          </IconButton>
        </Stack>
      </Box>

      {/* Крапки */}
      {count > 1 && (
        <Stack direction="row" spacing={1}>
          {items.map((it, idx) => (
            <Box
              key={it.id}
              onClick={() => setI(idx)}
              sx={{ width: 12, height: 12, borderRadius: '50%', cursor: 'pointer', bgcolor: idx === i ? 'primary.main' : 'rgba(0,0,0,.25)', transition: 'transform .2s', transform: idx === i ? 'scale(1.3)' : 'none' }}
            />
          ))}
        </Stack>
      )}
      <Typography sx={{ color: 'text.secondary' }}>{i + 1} / {count}</Typography>

      {role === 'mentor' && allowEditing && <GalleryEditor open={editorOpen} onClose={() => setEditorOpen(false)} day={day} onSave={(media) => updateDay(day.id, { media })} />}
    </Stack>
  );
}
