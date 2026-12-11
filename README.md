# Crypto-Web

Dashboard de criptomonedas conectado a la API pública de Binance, sin una lista fija de doce activos. Incluye todos los pares contra USDT con precio y volumen válidos que entrega el proveedor, búsqueda global, favoritos, ordenamiento, paginación y gráficos históricos.

Si el proveedor no responde, conserva una captura de cotizaciones del mercado; nunca genera precios aleatorios. El historial solo se dibuja cuando la API devuelve velas válidas.

## Desarrollo
Node 24.

```sh
cd client
npm install --legacy-peer-deps
npm start
```

`npm run build` genera `client/build`. Configuración de Netlify y Vercel incluida. La ruta base se puede definir con `PUBLIC_URL`.
