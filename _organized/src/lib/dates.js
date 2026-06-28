// Клієнтська логіка дат відкриття днів.

// Сьогоднішня локальна дата у форматі YYYY-MM-DD (для порівняння з unlockDate).
export function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Чи настала дата відкриття дня (за календарем).
export function isDateUnlocked(unlockDate) {
  return todayStr() >= unlockDate;
}

// Додати n днів до дати "YYYY-MM-DD" → "YYYY-MM-DD".
export function addDaysStr(dateStr, n) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + n);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

// Нормалізація пароля: нижній регістр, без пробілів по краях і всередині.
export function normalizePassword(s) {
  return (s || '').trim().toLowerCase().replace(/\s+/g, '');
}

// Гарна дата для показу: "29.06".
export function prettyDate(unlockDate) {
  const [, m, d] = unlockDate.split('-');
  return `${d}.${m}`;
}
