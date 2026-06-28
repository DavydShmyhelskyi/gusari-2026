import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { manifest } from './content.js';
import { isDateUnlocked, normalizePassword, addDaysStr } from './dates.js';

// ─────────────────────────────────────────────────────────────────────────────
//  Єдине сховище застосунку:
//   • СЕСІЯ: роль (діти/наставник)                          → localStorage
//   • КОНТЕНТ: правки наставника поверх manifest             → localStorage
//  Експорт/Імпорт JSON дозволяє переносити правки між пристроями.
//
//  ВІДКРИТТЯ ДНІВ:
//   • за датою (manifest.unlockDate) — постійно;
//   • роль «наставник» — бачить усі дні;
//   • пароль (назва країни) — відкриває ОДНОРАЗОВО (не зберігається):
//     повернувся на карту → день знову закритий, поки не настала його дата.
// ─────────────────────────────────────────────────────────────────────────────

const SESSION_KEY = 'gusari2026.session.v1';
const CONTENT_KEY = 'gusari2026.content.v1';

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  return fallback;
}
function persist(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [session, setSession] = useState(() => load(SESSION_KEY, { role: 'kids' }));
  const [overrides, setOverrides] = useState(() => load(CONTENT_KEY, {}));

  // Редагування доступне лише коли manifest.allowEditing !== false (для деплою — false).
  const allowEditing = manifest.allowEditing !== false;

  const setRole = useCallback((role) => {
    const next = { ...session, role };
    setSession(next);
    persist(SESSION_KEY, next);
  }, [session]);

  const saveOverrides = useCallback((next) => {
    setOverrides(next);
    if (!persist(CONTENT_KEY, next)) {
      alert(
        'Правки застосовано, але не вмістилися у памʼять браузера (мабуть, завеликі фото).\n' +
          'Скористайся «Експорт правок», щоб зберегти у файл.'
      );
    }
  }, []);

  const checkPin = useCallback((pin) => normalizePassword(pin) === normalizePassword(manifest.mentorPin), []);

  // Дата Дня 1 (можна змінити; решта днів — послідовно за нею)
  const startDate = overrides.startDate || manifest.startDate || manifest.days[0].unlockDate;
  const setStartDate = useCallback((date) => saveOverrides({ ...overrides, startDate: date }), [overrides, saveOverrides]);

  // Дні: manifest + правки наставника; дата відкриття рахується від startDate.
  const days = useMemo(
    () => manifest.days.map((d, i) => ({ ...d, ...(overrides[d.id] || {}), unlockDate: addDaysStr(startDate, i) })),
    [overrides, startDate]
  );

  // День відкритий лише за датою або в режимі наставника (пароль = одноразово, в App).
  const isDayUnlocked = useCallback(
    (day) => session.role === 'mentor' || isDateUnlocked(day.unlockDate),
    [session.role]
  );

  const updateDay = useCallback(
    (id, patch) => saveOverrides({ ...overrides, [id]: { ...(overrides[id] || {}), ...patch } }),
    [overrides, saveOverrides]
  );
  const resetContent = useCallback(() => saveOverrides({}), [saveOverrides]);

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify({ camp: manifest.camp, overrides }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gusari-2026-pravky.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [overrides]);

  const importJson = useCallback(
    (parsed) => {
      const next = parsed && parsed.overrides ? parsed.overrides : parsed;
      if (next && typeof next === 'object') saveOverrides(next);
    },
    [saveOverrides]
  );

  const value = {
    role: session.role,
    setRole,
    days,
    startDate,
    setStartDate,
    isDayUnlocked,
    checkPin,
    updateDay,
    resetContent,
    exportJson,
    importJson,
    allowEditing,
    mentorPin: manifest.mentorPin,
    camp: manifest.camp,
    notesDriveUrl: manifest.notesDriveUrl,
    overviewNote: manifest.overviewNote,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp() має бути всередині <AppProvider>');
  return ctx;
}
