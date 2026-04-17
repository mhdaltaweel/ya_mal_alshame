// c'est pour le browser car je suis en développement
// car la notification ne fonctionne pas en développement
// le browser se bloque le stream
// En production je n'aurai plus besoin
const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
    // SSE route — stream sans buffering
    app.use(
        '/api/admin/notifications/stream',
        createProxyMiddleware({
            target: 'http://localhost:5000',
            changeOrigin: true,
            selfHandleResponse: false,
        })
    );

    // Toutes les autres routes API
    app.use(
        '/api',
        createProxyMiddleware({
            target: 'http://localhost:5000',
            changeOrigin: true,
        })
    );
};
