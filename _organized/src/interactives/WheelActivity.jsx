import { useState, useRef, useMemo, useEffect } from 'react';
import { Box, Typography, Button, Paper, Stack, Checkbox, FormControlLabel, Chip, Alert } from '@mui/material';
import CasinoIcon from '@mui/icons-material/Casino';
import EditIcon from '@mui/icons-material/Edit';
import { assetUrl } from '../lib/content.js';
import { useApp } from '../lib/store.jsx';
import WheelEditor from './WheelEditor.jsx';

// День 1 «Поліанна»: колесо з кепськими ситуаціями. Дитина крутить →
// колесо плавно сповільнюється → випадає ситуація + мем → завдання знайти радість.
// Для дітей: галочка «прибирати використані». Для наставника: кнопка редагування.

const SEGMENT_COLORS = ['#FF6B35', '#2EC4B6', '#7C4DFF', '#FFC15E', '#E63946', '#3A86FF', '#06D6A0', '#FB5607'];
const SPIN_MS = 4500;

// Гарантувати кожній ситуації стабільний id (для відстеження використаних).
function withIds(list) {
  let max = list.reduce((m, s) => Math.max(m, s.id || 0), 0);
  return list.map((s) => (s.id ? s : { ...s, id: ++max }));
}

// Шлях сектора-«пирога» для SVG.
function slicePath(cx, cy, r, startDeg, endDeg) {
  const a0 = ((startDeg - 90) * Math.PI) / 180;
  const a1 = ((endDeg - 90) * Math.PI) / 180;
  const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
  const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M${cx},${cy} L${x0},${y0} A${r},${r} 0 ${large} 1 ${x1},${y1} Z`;
}

export default function WheelActivity({ day }) {
  const { role, updateDay, allowEditing } = useApp();
  const items = useMemo(() => withIds(day.wheelItems || []), [day.wheelItems]);
  const N = items.length;
  const seg = N ? 360 / N : 0;

  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [selected, setSelected] = useState(null);
  const [used, setUsed] = useState([]);
  const [removeUsed, setRemoveUsed] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const timer = useRef(null);
  const revealRef = useRef(null);

  // Після того як випала ситуація — плавно проскролити до мему.
  useEffect(() => {
    if (selected && revealRef.current) {
      revealRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [selected]);

  const remaining = removeUsed ? N - used.length : N;
  const finished = removeUsed && used.length >= N;

  function spin() {
    if (spinning || N === 0) return;
    const candidates = removeUsed ? items.filter((it) => !used.includes(it.id)) : items;
    if (candidates.length === 0) return;

    setSpinning(true);
    setSelected(null);

    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    const k = items.findIndex((it) => it.id === pick.id); // сектор у повному колесі

    const centerK = k * seg + seg / 2;
    const desiredMod = (360 - centerK) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    let delta = desiredMod - currentMod;
    if (delta < 0) delta += 360;
    setRotation(rotation + 5 * 360 + delta);

    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setSelected(pick);
      if (removeUsed) setUsed((prev) => [...prev, pick.id]);
      setSpinning(false);
    }, SPIN_MS + 150);
  }

  function resetUsed() {
    setUsed([]);
    setSelected(null);
  }

  function toggleRemoveUsed(e) {
    setRemoveUsed(e.target.checked);
    setUsed([]);
    setSelected(null);
  }

  function handleSaveEdits(newItems) {
    updateDay(day.id, { wheelItems: newItems });
    setUsed([]);
    setSelected(null);
  }

  const wheelSize = { xs: 300, md: 360 };

  return (
    <Stack spacing={2.5} alignItems="center">
      <Typography variant="h5" sx={{ fontWeight: 800, textAlign: 'center' }}>
        Крути колесо — і знайди причину для радості! 🎡
      </Typography>

      {/* Керування: галочка (діти) + лічильник + редагування (наставник) */}
      <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap justifyContent="center">
        <FormControlLabel
          control={<Checkbox checked={removeUsed} onChange={toggleRemoveUsed} />}
          label="Прибирати використані"
        />
        {removeUsed && <Chip color="secondary" label={`Залишилось ${remaining} / ${N}`} sx={{ fontWeight: 700 }} />}
        {role === 'mentor' && allowEditing && (
          <Button variant="outlined" color="info" startIcon={<EditIcon />} onClick={() => setEditorOpen(true)}>
            Редагувати
          </Button>
        )}
      </Stack>

      {/* Колесо + стрілка */}
      <Box sx={{ position: 'relative', width: wheelSize, height: wheelSize }}>
        <Box
          sx={{
            position: 'absolute', top: -6, left: '50%', transform: 'translateX(-50%)', zIndex: 2,
            width: 0, height: 0, borderLeft: '16px solid transparent', borderRight: '16px solid transparent',
            borderTop: '26px solid #2B2622', filter: 'drop-shadow(0 2px 2px rgba(0,0,0,.3))',
          }}
        />
        <Box
          sx={{
            width: '100%', height: '100%', borderRadius: '50%', boxShadow: 6,
            transform: `rotate(${rotation}deg)`,
            transition: `transform ${SPIN_MS}ms cubic-bezier(0.16, 1, 0.3, 1)`,
          }}
        >
          <svg viewBox="0 0 200 200" width="100%" height="100%">
            {items.map((it, i) => {
              const start = i * seg;
              const end = (i + 1) * seg;
              const mid = ((start + seg / 2 - 90) * Math.PI) / 180;
              const tx = 100 + 64 * Math.cos(mid);
              const ty = 100 + 64 * Math.sin(mid);
              const isUsed = removeUsed && used.includes(it.id);
              return (
                <g key={it.id}>
                  <path
                    d={slicePath(100, 100, 96, start, end)}
                    fill={SEGMENT_COLORS[i % SEGMENT_COLORS.length]}
                    fillOpacity={isUsed ? 0.18 : 1}
                    stroke="#fff"
                    strokeWidth="1.5"
                  />
                  <text
                    x={tx} y={ty} fill="#fff" fontSize="11" fontWeight="800"
                    textAnchor="middle" dominantBaseline="central"
                    opacity={isUsed ? 0.3 : 1}
                    transform={`rotate(${start + seg / 2}, ${tx}, ${ty})`}
                  >
                    {i + 1}
                  </text>
                </g>
              );
            })}
            <circle cx="100" cy="100" r="16" fill="#fff" stroke="#2B2622" strokeWidth="2" />
          </svg>
        </Box>
      </Box>

      {/* Кнопка / фінал */}
      {finished ? (
        <Stack spacing={2} alignItems="center">
          <Alert severity="success" sx={{ fontSize: '1.2rem', borderRadius: 3 }}>
            Усі ситуації пройдені! 🎉
          </Alert>
          <Button onClick={resetUsed} variant="contained" size="large" sx={{ fontSize: '1.2rem' }}>
            Скинути
          </Button>
        </Stack>
      ) : (
        <Button
          onClick={spin}
          disabled={spinning}
          variant="contained"
          size="large"
          startIcon={<CasinoIcon />}
          sx={{ fontSize: '1.4rem', py: 1.6, px: 5, boxShadow: 5, animation: spinning ? 'none' : 'floaty 2.2s ease-in-out infinite' }}
        >
          {spinning ? 'Крутиться…' : selected ? 'Крутити ще!' : 'Крутити!'}
        </Button>
      )}

      {/* Ревіл результату */}
      {selected && (
        <Paper ref={revealRef} key={selected.id} elevation={4} sx={{ p: { xs: 2.5, md: 4 }, borderRadius: 5, maxWidth: 760, width: '100%', textAlign: 'center', animation: 'popIn .45s ease both', scrollMarginTop: 80 }}>
          <Typography variant="h5" sx={{ fontWeight: 900, mb: 2, lineHeight: 1.25 }}>
            {selected.text}
          </Typography>
          {selected.image && (
            <Box
              component="img"
              src={assetUrl(selected.image)}
              alt=""
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
              sx={{ maxWidth: '100%', maxHeight: { xs: '40vh', md: '46vh' }, objectFit: 'contain', borderRadius: 3, boxShadow: 3 }}
            />
          )}
          {selected.caption && (
            <Typography sx={{ fontStyle: 'italic', color: 'text.secondary', mt: 1.5, fontSize: '1.15rem' }}>
              «{selected.caption}»
            </Typography>
          )}
          <Box sx={{ mt: 2.5, p: 1.5, borderRadius: 3, bgcolor: 'secondary.main', color: 'white' }}>
            <Typography sx={{ fontWeight: 800, fontSize: '1.1rem' }}>А тепер знайди тут причину порадіти! 😊</Typography>
          </Box>
        </Paper>
      )}

      {role === 'mentor' && allowEditing && (
        <WheelEditor open={editorOpen} onClose={() => setEditorOpen(false)} day={day} onSave={handleSaveEdits} />
      )}
    </Stack>
  );
}
