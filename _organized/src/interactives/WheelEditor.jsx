import { useState, useEffect } from 'react';
import {
  Dialog, AppBar, Toolbar, Box, Container, Stack, Typography, Button, Paper, Chip,
  TextField, Select, MenuItem, FormControl, InputLabel,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SaveIcon from '@mui/icons-material/Save';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import { assetUrl, listAssetPaths, manifest } from '../lib/content.js';
import { useApp } from '../lib/store.jsx';

// Нормалізувати ситуації: гарантувати кожній стабільний id.
function withIds(list) {
  let max = list.reduce((m, s) => Math.max(m, s.id || 0), 0);
  return list.map((s) => (s.id ? s : { ...s, id: ++max }));
}

const MEDIA_PREFIX = 'assets/day1-italia/media/';
const basename = (p) => (p || '').split('/').pop();

// Редактор ситуацій колеса «Поліанна» (тільки для наставника).
export default function WheelEditor({ open, onClose, day, onSave }) {
  const { exportJson, importJson } = useApp();
  const [items, setItems] = useState([]);
  const mediaOptions = listAssetPaths(MEDIA_PREFIX);

  useEffect(() => {
    if (open) setItems(withIds(day.wheelItems || []));
  }, [open, day]);

  function update(id, field, value) {
    setItems((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  }
  function uploadImage(id, file) {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => update(id, 'image', r.result); // data-URL: видно одразу
    r.readAsDataURL(file);
  }
  function addItem() {
    const newId = items.reduce((m, s) => Math.max(m, s.id), 0) + 1;
    setItems((prev) => [...prev, { id: newId, text: 'Нова ситуація', image: null, caption: '' }]);
  }
  function removeItem(id) {
    if (confirm('Видалити цю ситуацію?')) setItems((prev) => prev.filter((s) => s.id !== id));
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
    if (confirm('Повернути ситуації до початкових? Поточні правки колеса зникнуть.')) {
      const def = manifest.days.find((d) => d.id === day.id)?.wheelItems || [];
      setItems(withIds(def));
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
            ✏️ Ситуації колеса «Поліанна»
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
              Зміни текст, підпис і картинку кожної ситуації. Картинку можна <b>завантажити з компʼютера</b> або <b>обрати</b> з наявних
              файлів у <code>assets/day1-italia/media/</code>. Після «Зберегти» зміни одразу зʼявляться в колесі дітей.
            </Typography>
            <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
              <Button variant="contained" color="secondary" startIcon={<AddIcon />} onClick={addItem}>
                Додати ситуацію
              </Button>
              <Button variant="outlined" startIcon={<FileDownloadIcon />} onClick={exportJson}>
                Експорт правок
              </Button>
              <Button variant="outlined" startIcon={<FileUploadIcon />} component="label">
                Імпорт правок
                <input type="file" accept="application/json" hidden onChange={doImport} />
              </Button>
              <Button variant="outlined" color="error" startIcon={<RestartAltIcon />} onClick={resetToDefault}>
                Скинути ситуації
              </Button>
            </Stack>
          </Paper>

          <Stack spacing={2.5}>
            {items.map((s, i) => (
              <Paper key={s.id} elevation={2} sx={{ p: 2.5, borderRadius: 4 }}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2.5}>
                  {/* Прев'ю + картинка */}
                  <Stack spacing={1} alignItems="center" sx={{ minWidth: 160 }}>
                    <Box sx={{ width: 160, height: 110, borderRadius: 3, overflow: 'hidden', bgcolor: '#EEE', display: 'grid', placeItems: 'center' }}>
                      {s.image ? (
                        <Box
                          component="img"
                          src={assetUrl(s.image)}
                          alt=""
                          onError={(e) => { e.currentTarget.style.display = 'none'; }}
                          sx={{ width: '100%', height: '100%', objectFit: 'contain' }}
                        />
                      ) : (
                        <Typography sx={{ color: 'text.disabled', fontSize: '.9rem' }}>без картинки</Typography>
                      )}
                    </Box>
                    <Button size="small" variant="contained" component="label" color="info" startIcon={<PhotoCameraIcon />} fullWidth>
                      Завантажити
                      <input type="file" accept="image/*" hidden onChange={(e) => uploadImage(s.id, e.target.files[0])} />
                    </Button>
                    {s.image && (
                      <Button size="small" color="error" onClick={() => update(s.id, 'image', null)}>
                        прибрати
                      </Button>
                    )}
                  </Stack>

                  {/* Поля */}
                  <Stack spacing={1.5} sx={{ flex: 1 }}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                      <Chip size="small" color="primary" label={`№ ${i + 1}`} />
                      <Button size="small" color="error" startIcon={<DeleteIcon />} onClick={() => removeItem(s.id)}>
                        Видалити
                      </Button>
                    </Stack>
                    <TextField label="Ситуація" value={s.text} fullWidth multiline onChange={(e) => update(s.id, 'text', e.target.value)} />
                    <TextField label="Підпис під мемом" value={s.caption || ''} fullWidth onChange={(e) => update(s.id, 'caption', e.target.value)} />
                    <FormControl fullWidth size="small">
                      <InputLabel>Картинка з наявних</InputLabel>
                      <Select
                        label="Картинка з наявних"
                        value={s.image && !s.image.startsWith('data:') && mediaOptions.includes(s.image) ? s.image : ''}
                        onChange={(e) => update(s.id, 'image', e.target.value || null)}
                        displayEmpty
                      >
                        <MenuItem value="">
                          <em>{s.image && s.image.startsWith('data:') ? '(завантажена картинка)' : '— без картинки —'}</em>
                        </MenuItem>
                        {mediaOptions.map((p) => (
                          <MenuItem key={p} value={p}>
                            {basename(p)}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Stack>
                </Stack>
              </Paper>
            ))}
          </Stack>

          <Stack direction="row" spacing={2} justifyContent="center" flexWrap="wrap" useFlexGap sx={{ my: 4 }}>
            <Button variant="outlined" size="large" color="info" startIcon={<AddIcon />} onClick={addItem} sx={{ fontSize: '1.1rem', py: 1.5, px: 4 }}>
              Додати ситуацію
            </Button>
            <Button variant="contained" size="large" color="secondary" startIcon={<SaveIcon />} onClick={saveAndClose} sx={{ fontSize: '1.2rem', py: 1.5, px: 5 }}>
              Зберегти зміни
            </Button>
          </Stack>
        </Container>
      </Box>
    </Dialog>
  );
}
