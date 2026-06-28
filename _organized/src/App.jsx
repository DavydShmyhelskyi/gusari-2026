import { useState } from 'react';
import { Box } from '@mui/material';
import Header from './components/Header.jsx';
import TravelMap from './components/TravelMap.jsx';
import DayView from './components/DayView.jsx';
import PasswordDialog from './components/PasswordDialog.jsx';
import MentorPinDialog from './components/MentorPinDialog.jsx';
import { useApp } from './lib/store.jsx';

export default function App() {
  const { days, role, setRole, isDayUnlocked } = useApp();
  const [selectedId, setSelectedId] = useState(null);
  const [pendingDay, setPendingDay] = useState(null); // день, що чекає пароль
  const [pinOpen, setPinOpen] = useState(false);

  const selected = selectedId != null ? days.find((d) => d.id === selectedId) : null;

  function handleSelect(day) {
    if (isDayUnlocked(day)) setSelectedId(day.id);
    else setPendingDay(day);
  }

  function handleRoleChange(v) {
    if (v === 'mentor' && role !== 'mentor') setPinOpen(true);
    else setRole(v);
  }

  return (
    <Box sx={{ minHeight: '100%' }}>
      {selected ? (
        <DayView day={selected} onBack={() => setSelectedId(null)} />
      ) : (
        <>
          <Header onRoleChange={handleRoleChange} />
          <TravelMap onSelectDay={handleSelect} />
        </>
      )}

      <PasswordDialog
        day={pendingDay}
        onClose={() => setPendingDay(null)}
        onSuccess={(day) => {
          // Пароль відкриває день ОДНОРАЗОВО (не зберігається):
          // після повернення на карту він знову закритий, поки не настала дата.
          setPendingDay(null);
          setSelectedId(day.id);
        }}
      />
      <MentorPinDialog
        open={pinOpen}
        onClose={() => setPinOpen(false)}
        onSuccess={() => {
          setRole('mentor');
          setPinOpen(false);
        }}
      />
    </Box>
  );
}
