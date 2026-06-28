import { useState, useEffect } from 'react';
import {
  Dialog, AppBar, Toolbar, Box, Container, Stack, Typography, Button, Paper, Chip, TextField,
  ToggleButtonGroup, ToggleButton, IconButton,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SaveIcon from '@mui/icons-material/Save';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import { manifest } from '../lib/content.js';
import { useApp } from '../lib/store.jsx';

function withIds(list) {
  let max = list.reduce((m, c) => Math.max(m, c.id || 0), 0);
  return list.map((c) => (c.id ? c : { ...c, id: ++max }));
}

// Редактор карток-завдань Дня 4 (для наставника).
export default function CardsEditor({ open, onClose, day, onSave }) {
  const { exportJson, importJson } = useApp();
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (open) setItems(withIds(day.cards || []));
  }, [open, day]);

  function update(id, field, value) {
    setItems((prev) => prev.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  }
  function add() {
    const id = items.reduce((m, c) => Math.max(m, c.id), 0) + 1;
    setItems((prev) => [...prev, { id, level: 'easy', text: 'Нове завдання' }]);
  }
  function remove(id) {
    if (confirm('Видалити цю картку?')) setItems((prev) => prev.filter((c) => c.id !== id));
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
    if (confirm('Повернути картки до початкових?')) setItems(withIds(manifest.days.find((d) => d.id === day.id)?.cards || []));
  }

  return (
    <Dialog fullScreen open={open} onClose={onClose}>
      <AppBar position="sticky" elevation={0} sx={{ background: 'linear-gradient(90deg,#7C4DFF,#9D7BFF)' }}>
        <Toolbar>
          <Button onClick={onClose} startIcon={<ArrowBackIcon />} sx={{ color: 'white', fontSize: '1.1rem' }}>
            Закрити
          </Button>
          <Typography variant="h6" sx={{ ml: 2, flex: 1, fontWeight: 800 }}>
            🃏 Картки-завдання — {day.country}
          </Typography>
          <Button variant="contained" color="secondary" startIcon={<SaveIcon />} onClick={saveAndClose} sx={{ fontWeight: 800 }}>
            Зберегти
          </Button>
        </Toolbar>
      </AppBar>

      <Box sx={{ p: { xs: 2, md: 4 }, bgcolor: '#FAF7FF', minHeight: '100%' }}>
        <Container maxWidth="md" disableGutters>
          <Paper elevation={1} sx={{ p: 2.5, mb: 3, borderRadius: 4 }}>
            <Typography sx={{ mb: 1.5 }}>Додай завдання, познач рівень (легке/важке) і розташуй у потрібному порядку.</Typography>
            <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
              <Button variant="contained" color="secondary" startIcon={<AddIcon />} onClick={add}>
                Додати картку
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

          <Stack spacing={2}>
            {items.map((c, i) => (
              <Paper key={c.id} elevation={2} sx={{ p: 2, borderRadius: 4 }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Chip size="small" color="primary" label={`№ ${i + 1}`} />
                  <Stack direction="row">
                    <IconButton onClick={() => move(i, -1)} disabled={i === 0} title="Вгору"><ArrowUpwardIcon /></IconButton>
                    <IconButton onClick={() => move(i, 1)} disabled={i === items.length - 1} title="Вниз"><ArrowDownwardIcon /></IconButton>
                    <IconButton color="error" onClick={() => remove(c.id)} title="Видалити"><DeleteIcon /></IconButton>
                  </Stack>
                </Stack>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }}>
                  <ToggleButtonGroup
                    exclusive
                    size="small"
                    value={c.level || 'easy'}
                    onChange={(_, v) => v && update(c.id, 'level', v)}
                  >
                    <ToggleButton value="easy" sx={{ fontWeight: 700 }}>🌱 Легке</ToggleButton>
                    <ToggleButton value="hard" sx={{ fontWeight: 700 }}>🔥 Важке</ToggleButton>
                  </ToggleButtonGroup>
                  <TextField label="Завдання" value={c.text} fullWidth multiline onChange={(e) => update(c.id, 'text', e.target.value)} />
                </Stack>
              </Paper>
            ))}
          </Stack>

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
