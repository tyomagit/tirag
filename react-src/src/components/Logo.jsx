export function Logomark({ size = 21, className = '' }) {
  return (
    <svg className={'logomark ' + className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <circle cx="9.3" cy="12" r="6.3" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="14.7" cy="12" r="6.3" stroke="var(--accent-warm)" strokeWidth="1.5" />
    </svg>
  );
}

export default function Logo({ href = 'index.html', className = '' }) {
  return (
    <a className={'logo ' + className} href={href} aria-label="ОТТИСК — на главную страницу">
      <Logomark />
      <span className="logo__word">ОТТИСК</span>
    </a>
  );
}
