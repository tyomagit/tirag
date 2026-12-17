import Icon from './Icon.jsx';

export default function Toast({ toast }) {
  return (
    <div className="acc-toast-region" role="status" aria-live="polite" aria-atomic="true">
      {toast ? (
        <div className={'acc-toast' + (toast.tone === 'error' ? ' acc-toast--error' : '')} key={toast.id}>
          <Icon name={toast.tone === 'error' ? 'close' : 'check'} size={16} />
          <span>{toast.message}</span>
        </div>
      ) : null}
    </div>
  );
}
