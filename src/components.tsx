import { useRef, useState, type DragEvent, type ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { imageUrl, yen, type Item } from "./api";
import { useAuth } from "./auth";

export function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  return (
    <header className="header">
      <Link to="/" className="logo">
        Wornly<span className="logo-sub">好きな雰囲気を、AI が覚えておくフリマ</span>
      </Link>
      <form
        className="header-search"
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`);
        }}
      >
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="言葉で探す（例：くすみカラーのゆるニット）" aria-label="言葉で探す" />
      </form>
      <nav className="nav">
        <NavLink to="/shelf">好きの棚</NavLink>
        <NavLink to="/styles">スタイルの地図</NavLink>
        {user ? (
          <>
            <NavLink to="/mypage">マイページ</NavLink>
            <button className="link-button" onClick={logout}>
              ログアウト
            </button>
            <Link to="/sell" className="button button-small">
              出品する
            </Link>
          </>
        ) : (
          <>
            <NavLink to="/login">ログイン</NavLink>
            <Link to="/signup" className="button button-small">
              はじめる
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}

export function ItemCard({ item }: { item: Item }) {
  return (
    <Link to={`/items/${item.id}`} className="card">
      <div className="card-image">
        <img src={imageUrl(item.image_url)} alt={item.title} loading="lazy" />
        {item.status === "sold" && <span className="sold-badge">SOLD</span>}
      </div>
      <div className="card-body">
        <p className="card-title">{item.title}</p>
        <p className="card-price">{yen(item.price)}</p>
      </div>
    </Link>
  );
}

// 点（似ている度）は画面に出さない（好みモデルの設計 v3：画面に出すのは服だけ）
export function ItemGrid({ items }: { items: Item[]; scores?: number[] }) {
  if (items.length === 0) return <p className="muted">まだありません</p>;
  return (
    <div className="grid">
      {items.map((it) => (
        <ItemCard key={it.id} item={it} />
      ))}
    </div>
  );
}

export function ImageDrop({
  onFile,
  onFiles,
  children,
  compact,
}: {
  onFile?: (f: File) => void;
  onFiles?: (fs: File[]) => void;
  children: ReactNode;
  compact?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const take = (files: FileList | null) => {
    const images = Array.from(files ?? []).filter((f) => f.type.startsWith("image/"));
    if (images.length === 0) return;
    if (onFiles) onFiles(images);
    else onFile?.(images[0]);
  };
  return (
    <div
      className={`drop ${over ? "drop-over" : ""} ${compact ? "drop-compact" : ""}`}
      onClick={() => input.current?.click()}
      onDragOver={(e: DragEvent) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e: DragEvent) => {
        e.preventDefault();
        setOver(false);
        take(e.dataTransfer.files);
      }}
      onPaste={(e) => take(e.clipboardData.files)}
      role="button"
      tabIndex={0}
    >
      <input ref={input} type="file" accept="image/*" multiple={!!onFiles} hidden onChange={(e) => take(e.target.files)} />
      {children}
    </div>
  );
}

export function Loading({ label }: { label: string }) {
  return (
    <div className="loading">
      <span className="spinner" />
      {label}
    </div>
  );
}

export function ErrorText({ error }: { error: string | null }) {
  return error ? <p className="error">{error}</p> : null;
}
