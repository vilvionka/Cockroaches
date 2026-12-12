import React from 'react';
import ReactDOM from 'react-dom/client';
import bridge from '@vkontakte/vk-bridge';
import App from './App.jsx';
import './index.css';

// Инициализируем SDK ВКонтакте сразу при загрузке
bridge.send('VKWebAppInit').catch((err) => console.warn('VK Bridge init:', err));

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

