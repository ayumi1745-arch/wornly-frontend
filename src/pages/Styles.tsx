import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, imageUrl, type Item, type MapPoint, type Style } from "../api";
import { ItemGrid, Loading } from "../components";

// まとまりごとの色（地図の点と凡例で使う）
const COLORS = ["#c2573a", "#3f6c8f", "#7a8f3f", "#8b5a9c", "#c89a2e", "#2f8a7e", "#b0476b", "#5b5f6b", "#9c6b3f", "#4a7bc0"];

export function StyleMap() {
  const navigate = useNavigate();
  const [styles, setStyles] = useState<Style[]>([]);
  const [points, setPoints] = useState<MapPoint[]>([]);
  const [focus, setFocus] = useState<number | null>(null);

  useEffect(() => {
    api.styles().then(setStyles);
    api.styleMap().then(setPoints);
  }, []);

  // PCA の座標を、画面の 0〜1 に合わせる
  const scale = useMemo(() => {
    if (points.length === 0) return null;
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    return (x: number, y: number) => ({
      left: ((x - minX) / (maxX - minX || 1)) * 92 + 4,
      top: ((y - minY) / (maxY - minY || 1)) * 88 + 6,
    });
  }, [points]);

  if (!scale) return <Loading label="スタイルの地図を描いています…" />;

  return (
    <div>
      <h1 className="page-title">スタイルの地図</h1>
      <p className="muted">
        出品されている服を、AI が見た目の近さだけで自動的にまとめました（k-means によるクラスタリング）。近くにある服ほど、雰囲気が似ています。
      </p>
      <div className="map-layout">
        <div className="map">
          {points.map((p) => {
            const pos = scale(p.x, p.y);
            const dim = focus !== null && p.cluster_id !== focus;
            return (
              <button
                key={p.id}
                className={`map-dot ${dim ? "map-dot-dim" : ""}`}
                style={{ left: `${pos.left}%`, top: `${pos.top}%`, borderColor: COLORS[(p.cluster_id ?? 0) % COLORS.length] }}
                onClick={() => navigate(`/items/${p.id}`)}
                title={p.title}
              >
                <img src={imageUrl(p.image_url)} alt={p.title} loading="lazy" />
              </button>
            );
          })}
          {styles.map((s) => {
            const pos = scale(s.x, s.y);
            return (
              <span key={s.id} className="map-label" style={{ left: `${pos.left}%`, top: `${pos.top}%`, background: COLORS[s.id % COLORS.length] }}>
                {s.name}
              </span>
            );
          })}
        </div>
        <ul className="legend">
          {styles.map((s) => (
            <li key={s.id} onMouseEnter={() => setFocus(s.id)} onMouseLeave={() => setFocus(null)}>
              <Link to={`/styles/${s.id}`}>
                <span className="legend-dot" style={{ background: COLORS[s.id % COLORS.length] }} />
                <strong>{s.name}</strong>
                <span className="muted small">{s.item_count} 着</span>
                <p className="muted small">{s.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function StyleDetail() {
  const id = Number(useParams().id);
  const [style, setStyle] = useState<Style | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  useEffect(() => {
    api.styles().then((all) => setStyle(all.find((s) => s.id === id) ?? null));
    api.items({ style: id, include_sold: "false", limit: 100 }).then(setItems);
  }, [id]);
  return (
    <div>
      <p className="eyebrow">
        <Link to="/styles">スタイルの地図</Link> ／ スタイル
      </p>
      <h1 className="page-title">{style?.name ?? "…"}</h1>
      <p className="muted">{style?.description}</p>
      <div className="section">
        <ItemGrid items={items} />
      </div>
    </div>
  );
}
