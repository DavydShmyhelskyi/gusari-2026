import { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, Typography } from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import { useApp } from '../lib/store.jsx';

// Модалка PIN-коду для входу в режим наставника.
export default function MentorPinDialog({ open, onClose, onSuccess }) {
  const { checkPin } = useApp();
  const [val, setVal] = useState('');
  const [err, setErr] = useState(false);

  useEffect(() => {
    if (open) {
      setVal('');
      setErr(false);
    }
  }, [open]);

  function submit(e) {
    if (e) e.preventDefault();
    if (checkPin(val)) onSuccess();
    else setErr(true);
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 4 } }}>
      <DialogTitle sx={{ fontWeight: 900, display: 'flex', alignItems: 'center', gap: 1 }}>
        <SchoolIcon color="primary" /> Режим наставника
      </DialogTitle>
      <form onSubmit={submit}>
        <DialogContent>
          <Typography sx={{ mb: 2, color: 'text.secondary' }}>
            Введи пароль наставника, щоб редагувати інтерактиви та читати конспекти.
          </Typography>
          <TextField
            autoFocus
            fullWidth
            type="password"
            label="Пароль наставника"
            value={val}
            onChange={(e) => {
              setVal(e.target.value);
              setErr(false);
            }}
            error={err}
            helperText={err ? 'Невірний пароль' : ' '}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 0 }}>
          <Button onClick={onClose}>Скасувати</Button>
          <Button type="submit" variant="contained" size="large">
            Увійти
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
