# Crypto-Web

Dashboard responsive de criptomonedas: búsqueda, ordenamiento, favoritos locales y gráfico por activo.

Intenta consultar cotizaciones y velas públicas de Binance. Si el servicio no responde, muestra datos ilustrativos con aviso visible. Los pares son USDT; no realiza operaciones ni maneja fondos.

## Desarrollo
Node.js 24.

```sh
cd client
npm install --legacy-peer-deps
npm start
```

`npm run build` genera `client/build`. Netlify tiene configuración en la raíz; en Vercel usar raíz `client` y Create React App.
