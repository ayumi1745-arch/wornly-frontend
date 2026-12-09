import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, ApiError, imageUrl, yen, type Item, type ScoredItem } from "../api";
import { useAuth } from "../auth";
import { ErrorText, ItemGrid, Loading } from "../components";

export default function ItemDetail() {
  const id = Number(useParams().id);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [item, setItem] = useState<Item | null>(null);
  const [similar, setSimilar] = useState<ScoredItem[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bought, setBought] = useState(false);

  useEffect(() => {
    setItem(null);
    setBought(false);
    setConfirming(false);
    api.item(id).then(setItem).catch(() => setError("商品が見つかりませんでした"));
    api.similar(id).then(setSimilar).catch(() => setSimilar([]));
    window.scrollTo(0, 0);
  }, [id]);

  if (!item) return error ? <ErrorText error={error} /> : <Loading label="読み込み中…" />;

  const mine = user?.id === item.seller.id;
  const buy = async () => {
    setBusy(true);
    setError(null);
    try {
      const p = await api.purchase(item.id);
      setItem(p.item);
      setBought(true);
      setConfirming(false);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "購入できませんでした");
    } finally {
      setBusy(false);
    }
  };
  const like = async () => {
    if (!user) return navigate("/login", { state: { from: `/items/${item.id}` } });
    setItem(await api.like(item.id));
  };
  const remove = async () => {
    await api.deleteItem(item.id);
    navigate("/mypage");
  };

  return (
    <div>
      <div className="detail">
        <div className="detail-image">
          <img src={imageUrl(item.image_url)} alt={item.title} />
          {item.status === "sold" && <span className="sold-badge sold-badge-large">SOLD</span>}
        </div>
        <div className="detail-info">
          <p className="eyebrow">
            {item.category}
            {item.cluster && (
              <>
                {" ・ "}
                <Link to={`/styles/${item.cluster.id}`}>{item.cluster.name}</Link>
              </>
            )}
          </p>
          <h1 className="detail-title">{item.title}</h1>
          <p className="detail-price">{yen(item.price)}</p>
          <div className="tags">
            {item.colors.map((c) => (
              <span key={c} className="tag">
                {c}
              </span>
            ))}
            {item.style_tags.map((t) => (
              <span key={t} className="tag tag-accent">
                {t}
              </span>
            ))}
          </div>
          <p className="detail-desc">{item.description}</p>
          <p className="muted small">出品者：{item.seller.name}</p>

          {bought && <div className="notice">購入しました。マイページの「買った服」から確認できます。</div>}
          <ErrorText error={error} />

          <div className="detail-actions">
            {item.status === "sold" ? (
              <button className="button" disabled>
                売り切れ
              </button>
            ) : mine ? (
              <button className="button button-ghost" onClick={remove}>
                出品を取り下げる
              </button>
            ) : !user ? (
              <Link className="button" to="/login" state={{ from: `/items/${item.id}` }}>
                ログインして購入する
              </Link>
            ) : confirming ? (
              <div className="confirm">
                <p>
                  {yen(item.price)} で購入します。よろしいですか？
                  <span className="muted small">（デモのため、実際の支払いは発生しません）</span>
                </p>
                <div className="row">
                  <button className="button" onClick={buy} disabled={busy}>
                    {busy ? "処理中…" : "購入を確定する"}
                  </button>
                  <button className="button button-ghost" onClick={() => setConfirming(false)}>
                    やめる
                  </button>
                </div>
              </div>
            ) : (
              <button className="button" onClick={() => setConfirming(true)}>
                購入手続きへ
              </button>
            )}
            <button className={`like ${item.liked ? "like-on" : ""}`} onClick={like} aria-label="いいね">
              {item.liked ? "♥" : "♡"} {item.like_count}
            </button>
          </div>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="section">
          <h2>この服に似ている服</h2>
          <ItemGrid items={similar.map((s) => s.item)} scores={similar.map((s) => s.score)} />
        </section>
      )}
    </div>
  );
}
