// Direcciones desde donde se abre la versión web de la app.
// Se cargan en la variable WEB_APP_URL de Render (si hay más de una, separadas por coma).
const origenesWeb = () => {
    return (process.env.WEB_APP_URL || '')
        .split(',')
        .map((origen) => origen.trim().replace(/\/+$/, ''))
        .filter(Boolean);
};

// Durante el desarrollo, la versión web corre en localhost
const esLocalhost = (origen) => /^http:\/\/localhost:\d+$/.test(origen);

// ¿Este origen (por ejemplo https://mi-app.netlify.app) es la versión web de la app?
const origenPermitido = (origen) => {
    return Boolean(origen) && (origenesWeb().includes(origen) || esLocalhost(origen));
};

// ¿Esta dirección completa pertenece a la versión web de la app?
const direccionWebPermitida = (direccion) => {
    try {
        return origenPermitido(new URL(direccion).origin);
    } catch (error) {
        return false;
    }
};

module.exports = {
    origenPermitido,
    direccionWebPermitida
};
