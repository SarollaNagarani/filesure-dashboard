// Small line icons, so no icon library is needed.
const PATHS = {
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  file: 'M6 3h9l4 4v14H6zM9 11h7M9 15h7',
  clock: 'M12 7v5l3 2M12 3a9 9 0 100 18 9 9 0 000-18',
  alert: 'M12 4l9 16H3zM12 10v4M12 17v.5',
  search: 'M11 4a7 7 0 100 14 7 7 0 000-14M20 20l-4-4',
  download: 'M12 4v11M7 11l5 5 5-5M5 20h14',
  bank: 'M3 9l9-5 9 5zM6 11v7M10 11v7M14 11v7M18 11v7M3 20h18',
  bars: 'M5 20v-7M12 20V5M19 20v-11',
  coins: 'M5 6c0-4 14-4 14 0s-14 4-14 0v12c0 4 14 4 14 0V6M5 12c0 4 14 4 14 0',
  people: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7M2 20c0-7 14-7 14 0M16 5a3 3 0 010 6M18 14c3 1 4 3 4 6',
  calendar: 'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c1 1 1 1.500 1 2.500h6c0-1 0-1.500 1-2.500A6 6 0 0012 3',
};

export default function Icon({ name, size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}