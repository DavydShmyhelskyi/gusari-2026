import { useState } from 'react';
import { Box, Typography, ToggleButtonGroup, ToggleButton } from '@mui/material';
import YouTubeIcon from '@mui/icons-material/YouTube';
import MovieIcon from '@mui/icons-material/Movie';
import { assetUrl } from '../lib/content.js';

// Витягти ID відео YouTube з різних форматів посилання.
function youtubeId(url) {
  const m = (url || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/))([\w-]{11})/);
  return m ? m[1] : null;
}
function label(v, i) {
  if (v.caption && v.caption.trim()) return v.caption.trim();
  return youtubeId(v.src) ? 'YouTube' : `Відео ${i + 1}`;
}

// Блок відео для дня (День 3 «Щедрий»).
// Якщо джерел кілька — спочатку обираєш, ЗВІДКИ дивитися, тоді показуємо одне.
export default function VideoSection({ videos }) {
  const [sel, setSel] = useState(0);
  if (!videos || videos.length === 0) return null;

  const multi = videos.length > 1;
  const v = videos[Math.min(sel, videos.length - 1)];
  const ytId = youtubeId(v.src);

  return (
    <Box sx={{ mt: 4, width: '100%' }}>
      <Typography variant="h5" sx={{ fontWeight: 800, textAlign: 'center', mb: 2 }}>
        Відео 🎬
      </Typography>

      {multi && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
          <ToggleButtonGroup
            value={sel}
            exclusive
            onChange={(_, x) => x != null && setSel(x)}
            sx={{ flexWrap: 'wrap', '& .MuiToggleButton-root': { fontWeight: 700, px: 2, gap: 0.6, borderRadius: '999px !important', m: 0.5, border: '1px solid rgba(0,0,0,.15)' } }}
          >
            {videos.map((vi, i) => (
              <ToggleButton key={i} value={i}>
                {youtubeId(vi.src) ? <YouTubeIcon fontSize="small" /> : <MovieIcon fontSize="small" />}
                {label(vi, i)}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>
      )}

      <Box sx={{ maxWidth: 900, mx: 'auto' }}>
        <Box sx={{ position: 'relative', pt: '56.25%', borderRadius: 3, overflow: 'hidden', boxShadow: 4, bgcolor: '#000' }}>
          {ytId ? (
            <Box
              component="iframe"
              key={ytId}
              src={`https://www.youtube-nocookie.com/embed/${ytId}`}
              title={label(v, sel)}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
            />
          ) : (
            <Box
              component="video"
              key={v.src}
              src={assetUrl(v.src)}
              controls
              sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
            />
          )}
        </Box>
        {!multi && v.caption && (
          <Typography sx={{ textAlign: 'center', mt: 1, color: 'text.secondary', fontWeight: 600 }}>{v.caption}</Typography>
        )}
      </Box>
    </Box>
  );
}
