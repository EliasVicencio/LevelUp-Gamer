import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Estilos base
import './index.css';

// Bootstrap
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

// Estilos existentes
import './styles/admin.css';
import './styles/login.css';
import './styles/MetodoPago.css';
import './styles/Pedido.css';
import './styles/styles.css';

// LevelUp Gamer 2.0
import './styles/design-system.css';

const root = ReactDOM.createRoot(
    document.getElementById('root')
);

root.render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);
