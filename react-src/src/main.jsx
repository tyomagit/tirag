import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

function addHeadLink(rel, href, type) {
  const link = document.createElement('link');
  link.rel = rel;
  link.href = href;
  if (type) link.type = type;
  document.head.appendChild(link);
}

addHeadLink('icon', 'images/favicon.svg', 'image/svg+xml');
addHeadLink('apple-touch-icon', 'images/apple-touch-icon.png');

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
