import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// Remove loading screen when app is mounted
const rootElement = document.getElementById('root');
const loadingElement = document.querySelector('.app-loading');

if (loadingElement) {
  loadingElement.style.display = 'none';
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)