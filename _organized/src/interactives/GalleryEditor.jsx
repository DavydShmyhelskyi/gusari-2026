import { useState, useEffect } from 'react';
import {
  Dialog, AppBar, Toolbar, Box, Container, Stack, Typography, Button, Paper, Chip, TextField, IconButton,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SaveIcon from '@mui/icons-material/Save';
import DeleteIcon from '@mui/icons-material/Delete';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import { assetUrl, manifest } from '../lib/content.js';
import { useApp } from '../lib/store.jsx';

function normalize(media) {
  let max = 0;
  return (media || []).map((m) => {
    const o = typeof m === 'string' ? { src: m, caption: '' } : m;
    const id = o.id ?? ++max;
    max = Math.max(max, id);
    return { id, src: o.src, caption: o.caption || '' };
  });
}

// Редактор фото галереї (для наставника): додавання/видалення/порядок/підписи.
export default function GalleryEditor({ open, onClose, day, onSave }) {
  const { exportJson, importJson } = useApp();
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (open) setItems(normalize(day.media));
  }, [open, day]);

  function update(id, field, value) {
    setItems((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  }
  function addFiles(fileList) {
    const files = Array.from(fileList || []);
    let nextId = items.reduce((m, s) => Math.max(m, s.id), 0) + 1;
    Promise.all(
      files.map(
        (f) =>
          new Promise((resolve) => {
            const r = new FileReader();
            r.onload = () => resolve({ id: nextId++, src: r.result, caption: '' });
            r.readAsDataURL(f);
          })
      )
    ).then((added) => setItems((prev) => [...prev, ...added]));
  }
  function remove(id) {
    if (confirm('Видалити це фото?')) setItems((prev) => prev.filter((s) => s.id !== id));
  }
  function move(i, d) {
    setItems((prev) => {
      const j = i + d;
      if (j < 0 || j >= prev.length) return prev;
      const next = prev.slice();
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }
  function saveAndClose() {
    onSave(items);
    onClose();
  }
  function doImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        importJson(JSON.parse(r.result));
        onClose();
      } catch {
        alert('Не вдалося прочитати файл.');
      }
    };
    r.readAsText(file);
    e.target.value = '';
  }
  function resetToDefault() {
    if (confirm('Повернути фото до початкових? Поточні правки зникнуть.')) {
      setItems(normalize(manifest.days.find((d) => d.id === day.id)?.media || []));
    }
  }

  return (
    <Dialog fullScreen open={open} onClose={onClose}>
      <AppBar position="sticky" elevation={0} sx={{ background: 'linear-gradient(90deg,#7C4DFF,#9D7BFF)' }}>
        <Toolbar>
          <Button onClick={onClose} startIcon={<ArrowBackIcon />} sx={{ color: 'white', fontSize: '1.1rem' }}>
            Закрити
          </Button>
          <Typography variant="h6" sx={{ ml: 2, flex: 1, fontWeight: 800 }}>
            🖼️ Фото — {day.country}
          </Typography>
          <Button variant="contained" color="secondary" startIcon={<SaveIcon />} onClick={saveAndClose} sx={{ fontWeight: 800 }}>
            Зберегти
          </Button>
        </Toolbar>
      </AppBar>

      <Box sx={{ p: { xs: 2, md: 4 }, bgcolor: '#FAF7FF', minHeight: '100%' }}>
        <Container maxWidth="md" disableGutters>
          <Paper elevation={1} sx={{ p: 2.5, mb: 3, borderRadius: 4 }}>
            <Typography sx={{ mb: 1.5 }}>
              Завантаж фото з компʼютера (можна одразу кілька), додай підписи й розташуй у потрібному порядку.
              Після «Зберегти» презентація одразу оновиться.
            </Typography>
            <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
              <Button variant="contained" color="secondary" startIcon={<AddPhotoAlternateIcon />} component="label">
                Додати фото
                <input type="file" accept="image/*" multiple hidden onChange={(e) => addFiles(e.target.files)} />
              </Button>
              <Button variant="outlined" startIcon={<FileDownloadIcon />} onClick={exportJson}>
                Експорт правок
              </Button>
              <Button variant="outlined" startIcon={<FileUploadIcon />} component="label">
                Імпорт правок
                <input type="file" accept="application/json" hidden onChange={doImport} />
              </Button>
              <Button variant="outlined" color="error" startIcon={<RestartAltIcon />} onClick={resetToDefault}>
                Скинути
              </Button>
            </Stack>
          </Paper>

          {items.length === 0 ? (
            <Typography sx={{ textAlign: 'center', color: 'text.secondary', py: 4 }}>Поки що жодного фото. Натисни «Додати фото».</Typography>
          ) : (
            <Stack spacing={2}>
              {items.map((s, i) => (
                <Paper key={s.id} elevation={2} sx={{ p: 2, borderRadius: 4, display: 'flex', gap: 2, alignItems: 'center' }}>
                  <Box sx={{ width: 120, height: 90, borderRadius: 2, overflow: 'hidden', bgcolor: '#EEE', flexShrink: 0 }}>
                    <Box
                      component="img"
                      src={assetUrl(s.src)}
                      alt=""
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                      sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </Box>
                  <Stack spacing={1} sx={{ flex: 1 }}>
                    <Chip size="small" color="primary" label={`№ ${i + 1}`} sx={{ alignSelf: 'flex-start' }} />
                    <TextField label="Підпис (необовʼязково)" value={s.caption} fullWidth size="small" onChange={(e) => update(s.id, 'caption', e.target.value)} />
                  </Stack>
                  <Stack>
                    <IconButton onClick={() => move(i, -1)} disabled={i === 0} title="Вгору"><ArrowUpwardIcon /></IconButton>
                    <IconButton onClick={() => move(i, 1)} disabled={i === items.length - 1} title="Вниз"><ArrowDownwardIcon /></IconButton>
                    <IconButton color="error" onClick={() => remove(s.id)} title="Видалити"><DeleteIcon /></IconButton>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          )}

          <Box sx={{ textAlign: 'center', my: 4 }}>
            <Button variant="contained" size="large" color="secondary" startIcon={<SaveIcon />} onClick={saveAndClose} sx={{ fontSize: '1.2rem', py: 1.5, px: 5 }}>
              Зберегти зміни
            </Button>
          </Box>
        </Container>
      </Box>
    </Dialog>
  );
}
