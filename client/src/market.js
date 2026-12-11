import snapshot from "./market-snapshot.json";
const KNOWN_ASSETS = [
  ["BTC", "Bitcoin", "#f7931a", 67420, 2.34, 2480000000],
  ["ETH", "Ethereum", "#a5a6ec", 3520, 1.82, 1340000000],
  ["SOL", "Solana", "#72eac5", 148.65, 5.21, 624000000],
  ["BNB", "BNB", "#efc455", 585.32, -0.84, 318000000],
  ["XRP", "XRP", "#c7d0da", 0.524, -1.62, 296000000],
  ["ADA", "Cardano", "#5997ff", 0.462, 3.14, 187000000],
  ["DOGE", "Dogecoin", "#d4b767", 0.154, 4.08, 241000000],
  ["AVAX", "Avalanche", "#f46e73", 36.8, -2.15, 154000000],
  ["LINK", "Chainlink", "#6b90fb", 17.63, 1.47, 128000000],
  ["DOT", "Polkadot", "#ed6eb5", 6.84, -0.64, 97000000],
  ["LTC", "Litecoin", "#acb9cc", 82.45, 0.92, 112000000],
  ["ATOM", "Cosmos", "#a9a0ec", 8.23, -1.08, 68000000],
].map(([ticker, name, color, price, change, volume]) => ({
  ticker,
  name,
  color,
  price,
  change,
  volume,
  symbol: `${ticker}USDT`,
}));
export const DEMO_HISTORY = [
  38, 41, 39, 45, 42, 48, 44, 50, 47, 53, 49, 56, 52, 58, 55, 62, 57, 63, 60,
  68, 64, 72, 66, 74, 70, 78, 73, 83, 77, 85, 81, 90,
];
export function filterMarket(
  rows,
  query = "",
  mode = "all",
  favorites = [],
  sort = "volume",
) {
  const result = rows.filter(
    (row) =>
      `${row.name} ${row.ticker}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()) &&
      (mode !== "favorites" || favorites.includes(row.ticker)) &&
      (mode !== "gainers" || row.change > 0) &&
      (mode !== "losers" || row.change < 0),
  );
  return [...result].sort((a, b) =>
    sort === "name"
      ? a.name.localeCompare(b.name)
      : sort === "price"
        ? b.price - a.price
        : sort === "change"
          ? b.change - a.change
          : b.volume - a.volume,
  );
}
export function readFavorites() {
  try {
    const value = JSON.parse(
      localStorage.getItem("crypto-web-favorites") || "[]",
    );
    return Array.isArray(value)
      ? value.filter((v) => typeof v === "string")
      : [];
  } catch {
    return [];
  }
}
export function saveFavorites(value) {
  try {
    localStorage.setItem("crypto-web-favorites", JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
export function normalizeTickers(data) {
  if (!Array.isArray(data)) throw new Error("Respuesta de mercado inválida");
  const known = new Map(KNOWN_ASSETS.map((asset) => [asset.symbol, asset]));
  const rows = data
    .filter(
      (item) => typeof item.symbol === "string" && item.symbol.endsWith("USDT"),
    )
    .map((item) => {
      const ticker = item.symbol.slice(0, -4),
        asset = known.get(item.symbol) || {
          ticker,
          name: ticker,
          color: "#9fcfb6",
          symbol: item.symbol,
        };
      const price = Number(item.lastPrice),
        change = Number(item.priceChangePercent),
        volume = Number(item.quoteVolume);
      return Number.isFinite(price) &&
        price > 0 &&
        Number.isFinite(change) &&
        Number.isFinite(volume) &&
        volume > 0
        ? { ...asset, price, change, volume }
        : null;
    })
    .filter(Boolean);
  if (!rows.length) throw new Error("No hay cotizaciones disponibles");
  return rows;
}
export async function requestJSON(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error("El proveedor no está disponible");
  return response.json();
}
export const compact = (value) =>
  new Intl.NumberFormat("es-AR", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
export const money = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: value < 0.01 ? 10 : value < 1 ? 6 : 2,
  }).format(value);

export const ASSETS = normalizeTickers(snapshot);
