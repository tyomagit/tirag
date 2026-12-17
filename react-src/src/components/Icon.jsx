const paths = {
  heart: <path d="M12 20.2S3.8 15.4 2.4 10.6C1.3 6.9 3.6 4 6.9 4c2 0 3.8 1.3 5.1 3.1C13.3 5.3 15.1 4 17.1 4c3.3 0 5.6 2.9 4.5 6.6C20.2 15.4 12 20.2 12 20.2Z" />,
  bag: (
    <>
      <path d="M5.2 8h13.6L20 21H4L5.2 8Z" />
      <path d="M9 8V6.4a3 3 0 0 1 6 0V8" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="3.4" />
      <path d="M4.8 20c.6-3.6 3.4-5.6 7.2-5.6s6.6 2 7.2 5.6" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" />
    </>
  ),
  moon: <path d="M20.6 13.4A8.6 8.6 0 1 1 10.6 3.4a6.6 6.6 0 0 0 10 10Z" />,
  arrowRight: (
    <>
      <path d="M4 12h15" />
      <path d="m13.5 6 6 6-6 6" />
    </>
  ),
  trash: (
    <>
      <path d="M4.5 6.8h15M9.2 6.8V4.6h5.6v2.2M6.4 6.8 7.4 20h9.2l1-13.2" />
      <path d="M10.4 10.4v6M13.6 10.4v6" />
    </>
  ),
  star: <path d="m12 3.6 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8L12 3.6Z" fill="currentColor" stroke="none" />,
  grid: (
    <>
      <rect x="3.4" y="3.4" width="7" height="7" />
      <rect x="13.6" y="3.4" width="7" height="7" />
      <rect x="3.4" y="13.6" width="7" height="7" />
      <rect x="13.6" y="13.6" width="7" height="7" />
    </>
  ),
  phone: <path d="M6.4 3.6h3.2l1.5 4.2-2 1.4a12 12 0 0 0 5.7 5.7l1.4-2 4.2 1.5v3.2c0 1.1-.9 2-2 2C10.3 19.6 4.4 13.7 4.4 5.6c0-1.1.9-2 2-2Z" />,
  mail: (
    <>
      <rect x="3" y="5.4" width="18" height="13.2" rx="1" />
      <path d="m3.6 6.4 8.4 6.4 8.4-6.4" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-6.8-5.9-6.8-11a6.8 6.8 0 1 1 13.6 0C18.8 15.1 12 21 12 21Z" />
      <circle cx="12" cy="9.8" r="2.4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.3" />
      <path d="M12 7.1V12l3.3 2" />
    </>
  ),
  check: <path d="m4.5 12.6 5 5L20 6.8" />,
  edit: (
    <>
      <path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3Z" />
      <path d="m14 6 3 3" />
    </>
  ),
  logout: (
    <>
      <path d="M9.5 4H5.8A1.8 1.8 0 0 0 4 5.8v12.4A1.8 1.8 0 0 0 5.8 20h3.7" />
      <path d="M15 8l4 4-4 4M19 12H9" />
    </>
  ),
  lock: (
    <>
      <rect x="4.6" y="10.4" width="14.8" height="10" rx="1.4" />
      <path d="M8.2 10.4V7.6a3.8 3.8 0 0 1 7.6 0v2.8" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  telegram: (
    <>
      <path d="M20.6 4.2 2.9 11.1l5 1.7 1.7 5.6 2.8-3.4 4.4 3.2 3.8-14Z" />
      <path d="m7.9 12.8 8.1-6.2-5.3 8.4" />
    </>
  ),
  vk: (
    <>
      <path d="M3.4 7.4 8.1 16.6l4.7-9.2" />
      <path d="M15.4 7.4v9.2" />
      <path d="M15.4 12.1 20.4 7.4" />
      <path d="M15.4 12.1 20.4 16.6" />
    </>
  ),
  instagram: (
    <>
      <rect x="3.4" y="3.4" width="17.2" height="17.2" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.9" r="1.1" fill="currentColor" stroke="none" />
    </>
  )
};

export default function Icon({ name, size = 20, className = '', filled = false }) {
  return (
    <svg
      className={'icon ' + (filled ? 'icon--filled ' : '') + className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name] || null}
    </svg>
  );
}
