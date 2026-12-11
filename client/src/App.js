import React, { useEffect, useState } from "react";
import { BrowserRouter, useLocation, useNavigate } from "react-router-dom";
import {
  ASSETS,
  DEMO_HISTORY,
  compact,
  filterMarket,
  money,
  normalizeTickers,
  readFavorites,
  requestJSON,
  saveFavorites,
} from "./market";
import "./Market.css";
const API = "https://data-api.binance.vision/api/v3";
function Mark({ asset }) {
  return (
    <span className="coin-mark" style={{ "--coin": asset.color }}>
      {asset.ticker === "BTC" ? "₿" : asset.ticker.slice(0, 1)}
    </span>
  );
}
function Change({ value }) {
  return (
    <span className={value >= 0 ? "positive" : "negative"}>
      {value >= 0 ? "↗" : "↘"} {Math.abs(value).toFixed(2)}%
    </span>
  );
}
function Chart({ values, positive = true, large = false }) {
  const width = 600,
    height = large ? 190 : 50;
  const low = Math.min(...values),
    high = Math.max(...values);
  const points = values
    .map(
      (n, i) =>
        `${(i * width) / Math.max(values.length - 1, 1)},${height - 8 - ((n - low) / (high - low || 1)) * (height - 16)}`,
    )
    .join(" ");
  return (
    <svg
      className={large ? "price-chart" : "sparkline"}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={
        large
          ? "Evolución del precio en el período seleccionado"
          : "Variación del período"
      }
      preserveAspectRatio="none"
    >
      {large && (
        <>
          {[0.2, 0.5, 0.8].map((n) => (
            <line
              key={n}
              x1="0"
              y1={height * n}
              x2={width}
              y2={height * n}
              stroke="#2a3432"
              strokeDasharray="4 6"
            />
          ))}
          <polygon
            points={`0,${height} ${points} ${width},${height}`}
            fill={positive ? "rgba(104,224,174,.08)" : "rgba(242,133,133,.08)"}
          />
        </>
      )}
      <polyline
        points={points}
        fill="none"
        stroke={positive ? "#7ce5b4" : "#f29b9d"}
        strokeWidth={large ? "2.5" : "4"}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
function Dashboard() {
  const navigate = useNavigate(),
    location = useLocation();
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState(ASSETS),
    [query, setQuery] = useState(""),
    [mode, setMode] = useState("all"),
    [sort, setSort] = useState("volume"),
    [favorites, setFavorites] = useState(readFavorites),
    [status, setStatus] = useState("demo"),
    [updated, setUpdated] = useState(null),
    [refresh, setRefresh] = useState(0),
    [range, setRange] = useState("7d"),
    [history, setHistory] = useState(DEMO_HISTORY),
    [historyLive, setHistoryLive] = useState(false),
    [notice, setNotice] = useState("");
  const selectedTicker =
    new URLSearchParams(location.search).get("coin") ||
    (location.pathname.startsWith("/cryptos/")
      ? decodeURIComponent(location.pathname.split("/").pop()).replace(
          /USDT$/,
          "",
        )
      : "BTC");
  const selected = rows.find((r) => r.ticker === selectedTicker) || rows[0];
  useEffect(() => {
    let active = true;
    const controller = new AbortController(),
      timeout = setTimeout(() => controller.abort(), 8000);
    setStatus("loading");
    requestJSON(`${API}/ticker/24hr`, controller.signal)
      .then((data) => {
        if (!active) return;
        setRows(normalizeTickers(data));
        setUpdated(new Date());
        setStatus("live");
      })
      .catch(() => {
        if (active) {
          setStatus("demo");
          setRows(ASSETS);
          setUpdated(null);
        }
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      active = false;
      controller.abort();
      clearTimeout(timeout);
    };
  }, [refresh]);
  useEffect(() => {
    setHistoryLive(false);
    setHistory(DEMO_HISTORY);
    if (status !== "live") return;
    let active = true;
    const controller = new AbortController(),
      timeout = setTimeout(() => controller.abort(), 8000);
    const interval = range === "24h" ? "1h" : range === "7d" ? "4h" : "1d";
    requestJSON(
      `${API}/klines?symbol=${selected.symbol}&interval=${interval}&limit=${range === "7d" ? 42 : range === "24h" ? 24 : 30}`,
      controller.signal,
    )
      .then((data) => {
        if (!Array.isArray(data) || !data.length) throw new Error();
        const points = data.map((r) => Number(r[4]));
        if (points.some((v) => !Number.isFinite(v))) throw new Error();
        if (active) {
          setHistory(points);
          setHistoryLive(true);
        }
      })
      .catch(() => {})
      .finally(() => clearTimeout(timeout));
    return () => {
      active = false;
      controller.abort();
      clearTimeout(timeout);
    };
  }, [selected.symbol, status, range]);
  const visible = filterMarket(rows, query, mode, favorites, sort),
    gainers = rows.filter((r) => r.change > 0).length,
    volume = rows.reduce((sum, r) => sum + r.volume, 0);
  function toggleFavorite(ticker) {
    const next = favorites.includes(ticker)
      ? favorites.filter((v) => v !== ticker)
      : [...favorites, ticker];
    setFavorites(next);
    if (!saveFavorites(next))
      setNotice(
        "Los favoritos están disponibles durante esta sesión; no se pudieron guardar en el navegador.",
      );
  }
  useEffect(() => setPage(1), [query, mode, sort]);
  const pages = Math.max(1, Math.ceil(visible.length / 40));
  return (
    <div className="market-app">
      <a className="skip" href="#market-main">
        Ir al mercado
      </a>
      <aside className="market-sidebar">
        <a className="market-brand" href={process.env.PUBLIC_URL || "/"}>
          C<span>↗</span>
          <b>
            crypto<span>web</span>
          </b>
        </a>
        <p className="nav-label">WORKSPACE</p>
        <nav aria-label="Navegación">
          <button
            className={mode === "all" ? "active" : ""}
            onClick={() => setMode("all")}
          >
            <span>◈</span> Mercado
          </button>
          <button
            className={mode === "favorites" ? "active" : ""}
            onClick={() => setMode("favorites")}
          >
            <span>☆</span> Favoritos <small>{favorites.length}</small>
          </button>
          <button
            className={mode === "gainers" ? "active" : ""}
            onClick={() => setMode("gainers")}
          >
            <span>↗</span> En alza
          </button>
          <button
            className={mode === "losers" ? "active" : ""}
            onClick={() => setMode("losers")}
          >
            <span>↘</span> En baja
          </button>
        </nav>
        <div className="sidebar-bottom">
          <span className="author-avatar">GL</span>
          <div>
            Gonzalo Lucero<small>Crypto-Web</small>
          </div>
          <a
            href="https://github.com/GonLucero/Crypto-Web"
            target="_blank"
            rel="noreferrer"
            aria-label="Ver código en GitHub"
          >
            ↗
          </a>
        </div>
      </aside>
      <div className="market-workspace">
        <header className="market-topbar">
          <span>
            Workspace <i>/</i> Mercado
          </span>
          <span className={`source-pill ${status === "live" ? "live" : ""}`}>
            <i />
            {status === "live"
              ? `Binance · ${updated?.toLocaleTimeString("es-AR")}`
              : status === "loading"
                ? "Conectando…"
                : "Mercado"}
          </span>
        </header>
        <main id="market-main">
          <div className="market-title">
            <div>
              <p className="overline">TU VISTA DEL MERCADO</p>
              <h1>
                El mercado, en perspectiva<span>.</span>
              </h1>
              <p>Explorá activos, compará variaciones y seguí tus favoritos.</p>
            </div>
            <button
              className="refresh"
              onClick={() => setRefresh((v) => v + 1)}
              disabled={status === "loading"}
            >
              ↻ {status === "loading" ? "Actualizando" : "Actualizar"}
            </button>
          </div>
          <section className="metrics" aria-label="Resumen del mercado">
            <article>
              <span>Monedas</span>
              <strong>
                {rows.length}
                <small></small>
              </strong>
              <p>Mercado</p>
            </article>
            <article>
              <span>Volumen · 24 h</span>
              <strong>${compact(volume)}</strong>
              <p>
                {status === "live"
                  ? "Reportado por Binance"
                  : "Última cotización guardada"}
              </p>
            </article>
            <article>
              <span>Variación del mercado</span>
              <strong className="positive">
                {gainers}
                <small> en alza</small>
              </strong>
              <p>{rows.length - gainers} activos en baja o sin cambios</p>
            </article>
            <article>
              <span>Tu lista personal</span>
              <strong>
                {favorites.length}
                <small> favoritos</small>
              </strong>
              <p>Guardados en este navegador</p>
            </article>
          </section>
          <section className="market-focus">
            <div className="focus-heading">
              <div className="focus-asset">
                <Mark asset={selected} />
                <div>
                  <h2>
                    {selected.name} <span>{selected.ticker}</span>
                  </h2>
                  <p>
                    {historyLive
                      ? "Historial del proveedor"
                      : "Historial de precios"}
                  </p>
                </div>
              </div>
              <div
                className="ranges"
                role="group"
                aria-label="Período del gráfico"
              >
                {["24h", "7d", "30d"].map((period) => (
                  <button
                    key={period}
                    className={range === period ? "selected" : ""}
                    aria-pressed={range === period}
                    onClick={() => setRange(period)}
                  >
                    {period}
                  </button>
                ))}
              </div>
            </div>
            <div className="focus-price">
              <strong>{money(selected.price)}</strong>
              <Change value={selected.change} />
              <span>24 h</span>
            </div>
            {historyLive ? (
              <Chart values={history} large positive={selected.change >= 0} />
            ) : (
              <div className="chart-unavailable">
                {status === "loading"
                  ? "Cargando historial…"
                  : "Historial no disponible"}
              </div>
            )}
            <div className="chart-caption">
              <span>
                {historyLive
                  ? "Cierres de velas del período"
                  : "Historial no disponible"}
              </span>
              <span></span>
            </div>
          </section>
          <section className="market-list">
            <div className="list-title">
              <div>
                <h2>
                  {mode === "favorites"
                    ? "Tus favoritos"
                    : "Activos destacados"}
                </h2>
                <p>{visible.length} activos en esta vista</p>
              </div>
              <div className="market-tools">
                <label className="search-box">
                  <span aria-hidden="true">⌕</span>
                  <input
                    aria-label="Buscar activo"
                    placeholder="Buscar nombre o símbolo"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                <select
                  aria-label="Ordenar activos"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="volume">Mayor volumen</option>
                  <option value="price">Mayor precio</option>
                  <option value="change">Mayor variación</option>
                  <option value="name">Nombre A–Z</option>
                </select>
              </div>
            </div>
            <div className="mobile-modes">
              {[
                ["all", "Todos"],
                ["favorites", "Favoritos"],
                ["gainers", "En alza"],
                ["losers", "En baja"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  aria-pressed={mode === id}
                  onClick={() => setMode(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th aria-label="Favorito" />
                    <th>Activo</th>
                    <th>Precio</th>
                    <th>Variación 24 h</th>
                    <th>Volumen 24 h</th>
                    <th>Vista</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.slice((page - 1) * 40, page * 40).map((asset) => (
                    <tr
                      key={asset.ticker}
                      className={
                        asset.ticker === selected.ticker ? "selected-row" : ""
                      }
                    >
                      <td>
                        <button
                          className="star"
                          aria-label={`${favorites.includes(asset.ticker) ? "Quitar" : "Agregar"} ${asset.name} ${favorites.includes(asset.ticker) ? "de" : "a"} favoritos`}
                          aria-pressed={favorites.includes(asset.ticker)}
                          onClick={() => toggleFavorite(asset.ticker)}
                        >
                          {favorites.includes(asset.ticker) ? "★" : "☆"}
                        </button>
                      </td>
                      <td>
                        <button
                          className="asset-button"
                          onClick={() => navigate(`/?coin=${asset.ticker}`)}
                        >
                          <Mark asset={asset} />
                          <span>
                            <b>{asset.name}</b>
                            <small>{asset.ticker}</small>
                          </span>
                        </button>
                      </td>
                      <td>{money(asset.price)}</td>
                      <td>
                        <Change value={asset.change} />
                      </td>
                      <td>${compact(asset.volume)}</td>
                      <td>
                        <button
                          className="view-asset"
                          aria-label={`Ver ${asset.name}`}
                          onClick={() => navigate(`/?coin=${asset.ticker}`)}
                        >
                          ↗
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!visible.length && (
              <div className="empty-state">
                <span>⌕</span>
                <h3>
                  {mode === "favorites"
                    ? "Todavía no hay favoritos en esta búsqueda"
                    : "No encontramos ese activo"}
                </h3>
                <p>Probá otro nombre o agregá activos con la estrella.</p>
                <button
                  onClick={() => {
                    setQuery("");
                    setMode("all");
                  }}
                >
                  Ver todos los activos
                </button>
              </div>
            )}
          </section>
          <nav className="market-pagination" aria-label="Páginas del mercado">
            <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
              ← Anterior
            </button>
            <span>
              {page} / {pages} · {visible.length} monedas
            </span>
            <button
              disabled={page >= pages}
              onClick={() => setPage((p) => p + 1)}
            >
              Siguiente →
            </button>
          </nav>
          {notice && (
            <p role="status" className="storage-notice">
              {notice}
            </p>
          )}
          <footer>
            Crypto-Web · Diseño y desarrollo por <span>Gonzalo Lucero</span>
            <span>Crypto-Web</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
export default function App() {
  return (
    <BrowserRouter basename={process.env.PUBLIC_URL || "/"}>
      <Dashboard />
    </BrowserRouter>
  );
}
