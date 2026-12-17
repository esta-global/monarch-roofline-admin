// Chhote SVG icons, website ke Icon.jsx jaise
const paths = {
  phone: [
    'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
  ],
  home: ['M3 11 12 4l9 7', 'M5 10v10h14V10'],
  person: ['M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],
  quote: ['M7 7h4v4c0 3-1.5 5-4 6', 'M15 7h4v4c0 3-1.5 5-4 6'],
  image: [
    'M4 5h16v14H4z',
    'm4 16 5-5 4 4 2-2 5 5',
    'M15 9.5a1.5 1.5 0 1 0 0-.01',
  ],
  heading: ['M6 4v16', 'M18 4v16', 'M6 12h12'],
  gutter: ['M3 7h18v4a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z', 'M17 14v7'],
  roof: ['M3 12 12 4l9 8', 'M6 10v10h12V10'],
  grid: ['M4 4h7v7H4z', 'M13 4h7v7h-7z', 'M4 13h7v7H4z', 'M13 13h7v7h-7z'],
  folder: ['M3 6h6l2 2h10v11H3z'],
  pin: [
    'M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z',
    'M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  ],
  mail: ['M3 5h18v14H3z', 'm3 6 9 7 9-7'],
  external: ['M14 4h6v6', 'M20 4 10 14', 'M18 14v6H4V6h6'],
  logout: ['M15 4h4v16h-4', 'M10 8l-4 4 4 4', 'M6 12h10'],
  arrow: ['M5 12h14M13 6l6 6-6 6'],
  back: ['M19 12H5M11 6l-6 6 6 6'],
  up: ['m6 15 6-6 6 6'],
  down: ['m6 9 6 6 6-6'],
  trash: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13'],
  plus: ['M12 5v14', 'M5 12h14'],
  upload: ['M12 16V4', 'm7 9 5-5 5 5', 'M4 20h16'],
  check: ['m5 12 5 5 9-10'],
  alert: ['M12 8v5', 'M12 16.5v.01', 'M12 3 2 21h20z'],
  left: ['m15 6-6 6 6 6'],
  right: ['m9 6 6 6-6 6'],
  close: ['M6 6l12 12', 'M18 6 6 18'],
  menu: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
  dot: ['M12 12h.01'],
  dashboard: ['M4 4h7v9H4z', 'M13 4h7v5h-7z', 'M13 11h7v9h-7z', 'M4 15h7v5H4z'],
  settings: [
    'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    'M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  ],
  pages: ['M8 4h12v12H8z', 'M4 8v12h12'],
};

export default function Icon({ name, size = 18, className = '' }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {paths[name]?.map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}
