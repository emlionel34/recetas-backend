const { origenPermitido } = require('../config/origenes');

// Permite que la versión web de la app (que vive en otra dirección) use esta API.
// El navegador solo deja hacer pedidos a otra dirección si el servidor lo autoriza.
// Las apps de celular no envían "Origin", así que no les afecta.
const permitirOrigenesWeb = (req, res, next) => {
    const origen = req.headers.origin;

    if (origen && origenPermitido(origen)) {
        res.setHeader('Access-Control-Allow-Origin', origen);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    }

    // Antes de un pedido real, el navegador pregunta con OPTIONS si puede hacerlo
    if (req.method === 'OPTIONS') {
        return res.sendStatus(204);
    }

    next();
};

module.exports = { permitirOrigenesWeb };
