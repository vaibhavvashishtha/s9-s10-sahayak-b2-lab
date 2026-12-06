import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.js';
import { httpClient } from './api.js';
import { SrLog } from './dev/SrLog.js';
import { cssVariables } from './tokens.js';
import './styles.css';

document.documentElement.setAttribute('style', cssVariables());
const showSrLog = new URLSearchParams(location.search).has('sr');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App client={httpClient} />
    {showSrLog && <SrLog />}
  </StrictMode>,
);
