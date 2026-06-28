import { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, Typography, Box } from '@mui/material';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import { normalizePassword } from '../lib/dates.js';

// Модалка пароля для відкриття закритого дня. Пароль — українська назва країни.
export default function PasswordDialog({ day, onClose, onSuccess }) {
  const [val, setVal] = useState('');
  const [err, setErr] = useState(false);

  useEffect(() => {
    if (day) {
      setVal('');
      setErr(false);
    }
  }, [day]);

  function submit(e) {
    if (e) e.preventDefault();
    if (!day) return;
    if (normalizePassword(val) === normalizePassword(day.password)) onSuccess(day);
    else setErr(true);
  }

  return (
    <Dialog open={Boolean(day)} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 4 } }}>
      <DialogTitle sx={{ fontWeight: 900, display: 'flex', alignItems: 'center', gap: 1 }}>
        <LockOpenIcon color="primary" /> Відкрити день {day?.id}?
      </DialogTitle>
      <form onSubmit={submit}>
        <DialogContent>
          <Typography sx={{ mb: 2, color: 'text.secondary' }}>
            Цей день ще закритий. Введи пароль, щоб відкрити його раніше.
          </Typography>
          <TextField
            autoFocus
            fullWidth
            label="Пароль"
            value={val}
            onChange={(e) => {
              setVal(e.target.value);
              setErr(false);
            }}
            error={err}
            helperText={err ? 'Невірний пароль 🙈 Спробуй ще раз' : 'Підказка: українська назва країни'}
            sx={err ? { animation: 'drift .25s 2' } : undefined}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 0 }}>
          <Button onClick={onClose}>Скасувати</Button>
          <Button type="submit" variant="contained" size="large">
            Відкрити
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
