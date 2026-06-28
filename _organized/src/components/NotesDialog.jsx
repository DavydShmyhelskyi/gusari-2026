import { useState, useEffect } from 'react';
import { Dialog, AppBar, Toolbar, Box, Container, Typography, Button, Stack, ToggleButtonGroup, ToggleButton } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { noteHtml } from '../lib/content.js';

// Переглядач конспектів/матеріалів (для наставника).
// tabs: [{ label, path }] — вкладки з різними HTML-конспектами.
// links: [{ label, url }] — зовнішні посилання (Google Drive тощо).
export default function NotesDialog({ open, onClose, title, tabs = [], links = [] }) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (open) setT(0);
  }, [open]);

  const validTabs = tabs.filter((x) => x && x.path);
  const cur = validTabs[Math.min(t, validTabs.length - 1)];
  const html = cur ? noteHtml(cur.path) : '';

  return (
    <Dialog fullScreen open={open} onClose={onClose}>
      <AppBar position="sticky" elevation={0} sx={{ background: 'linear-gradient(90deg,#3A7D44,#5BA84F)' }}>
        <Toolbar>
          <Button onClick={onClose} startIcon={<ArrowBackIcon />} sx={{ color: 'white', fontSize: '1.1rem' }}>
            Закрити
          </Button>
          <Typography variant="h6" sx={{ ml: 2, fontWeight: 800 }}>
            📖 {title}
          </Typography>
        </Toolbar>
      </AppBar>

      <Box sx={{ bgcolor: '#FBFAF6', minHeight: '100%', py: { xs: 2, md: 4 } }}>
        <Container maxWidth="md">
          {/* Зовнішні посилання (матеріали) */}
          {links.length > 0 && (
            <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
              {links.map((l, i) => (
                <Button key={i} variant="contained" color="secondary" endIcon={<OpenInNewIcon />} component="a" href={l.url} target="_blank" rel="noopener noreferrer">
                  {l.label}
                </Button>
              ))}
            </Stack>
          )}

          {/* Вкладки конспектів */}
          {validTabs.length > 1 && (
            <ToggleButtonGroup value={t} exclusive onChange={(_, v) => v != null && setT(v)} size="small" sx={{ mb: 2, flexWrap: 'wrap' }}>
              {validTabs.map((tab, i) => (
                <ToggleButton key={i} value={i} sx={{ fontWeight: 700 }}>
                  {tab.label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          )}

          {/* Сам конспект */}
          <Box
            className="note-content"
            sx={{ bgcolor: 'white', p: { xs: 2.5, md: 4 }, borderRadius: 3, boxShadow: 1, fontSize: '1.05rem' }}
            dangerouslySetInnerHTML={{ __html: html || '<p>Конспект недоступний.</p>' }}
          />
        </Container>
      </Box>
    </Dialog>
  );
}
