// Uber-style: black & white, bold type, soft grey surfaces. One brand accent.
export const C = {
  ink: '#000000',
  sub: '#5E5E5E',
  faint: '#A6A6A6',
  line: '#EEEEEE',
  bg: '#FFFFFF',
  tile: '#F3F3F3',
  card: '#FFFFFF',
  brand: '#FF5A36', // Mooovv orange, used sparingly
  green: '#05A357',
  greenSoft: '#E6F6EE',
  blue: '#276EF1',
  danger: '#E11900',
  dangerSoft: '#FFEFED',
  sunSoft: '#FFF6DB',
};

export const R = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 };

export const shadow = {
  shadowColor: '#000',
  shadowOpacity: 0.12,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 4 },
  elevation: 8,
};

export function money(n) {
  const s = String(Math.round(n));
  return 'R' + s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/** Money from cents, e.g. 85000 → "R850". */
export function rands(cents) {
  return money((cents || 0) / 100);
}

export function clockIn(minutes) {
  const d = new Date(Date.now() + minutes * 60000);
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}
