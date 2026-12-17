export default function EmptyState({ icon, title, text, children }) {
  return (
    <div className="acc-empty">
      <div className="acc-empty__icon" aria-hidden="true">{icon}</div>
      <h2 className="acc-empty__title">{title}</h2>
      <p className="acc-empty__text">{text}</p>
      <div className="acc-empty__actions">{children}</div>
    </div>
  );
}
