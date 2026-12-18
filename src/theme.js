export const C = {
  primary: '#FF5A36',
  primaryDark: '#E0451F',
  primarySoft: '#FFE8E1',
  ink: '#16161A',
  sub: '#6B6B76',
  faint: '#A3A3AD',
  line: '#ECEAE6',
  bg: '#F7F5F2',
  card: '#FFFFFF',
  mint: '#1FB58F',
  mintSoft: '#DDF5EE',
  sun: '#FFC23D',
  sunSoft: '#FFF3D6',
  danger: '#E5484D',
};

export const R = { sm: 10, md: 16, lg: 24, xl: 32, pill: 999 };

export const shadow = {
  shadowColor: '#000',
  shadowOpacity: 0.08,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 6 },
  elevation: 6,
};

export function money(n) {
  const s = String(Math.round(n));
  return 'R' + s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}
