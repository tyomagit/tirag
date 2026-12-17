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

addHeadLink('icon', 'favicon.ico', 'image/x-icon');
addHeadLink('icon', 'images/favicon-ottisk.svg', 'image/svg+xml');
addHeadLink('apple-touch-icon', 'images/apple-touch-icon-ottisk.png');

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
