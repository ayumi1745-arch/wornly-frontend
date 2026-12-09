import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, CATEGORIES, imageUrl, type Item, type Recommendations, type Style } from "../api";
import { useAuth } from "../auth";
import { ImageDrop, ItemGrid } from "../components";

export default function Home() {
  const navigate = useNavigate();
  const [items, setItems] = useState<Item[]>([]);
  const [styles, setStyles] = useState<Style[]>([]);
  const [category, setCategory] = useState<string>("");
  const [recs, setRecs] = useState<Recommendations | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    api.recommendations().then(setRecs).catch(() => setRecs(null));
  }, [user]);

  useEffect(() => {
    api.styles().then(setStyles).catch(() => setStyles([]));
  }, []);
  useEffect(() => {
    api.items({ category, include_sold: "false", limit: 40 }).then(setItems).catch(() => setItems([]));
  }, [category]);

  return (
    <div>
      <section className="hero">
        <div className="hero-text">
          <p className="eyebrow">Pinterest で集めた、好きな服のスクショ。</p>
          <h1>
            好きな雰囲気を、
            <br />
            覚えておくフリマ。
          </h1>
          <p className="lead">
            好きな服のスクショを棚に置いておくだけ。Wornly があなたの好きを覚えて、フリマの出品から好きそうな服を選びます。
          </p>
        </div>
        <ImageDrop onFiles={(fs) => navigate(user ? "/shelf" : "/signup", { state: { files: fs } })}>
          <div className="drop-inner">
            <span className="drop-icon">＋</span>
            <strong>好きな服のスクショを置く</strong>
            <span className="muted">何枚でも。クリックして選ぶ・ドラッグ・貼り付けでも</span>
          </div>
        </ImageDrop>
      </section>

      {recs && recs.items.length > 0 && (
        <section className="section">
          <div className="section-head">
            <div>
              <h2>{recs.personalized ? "あなたへのおすすめ" : "はじめての方へのおすすめ"}</h2>
              {!recs.personalized && (
                <p className="muted small">
                  <Link to="/shelf">好きの棚</Link>にスクショを置くと、あなた向けに変わります
                </p>
              )}
            </div>
          </div>
          <ItemGrid items={recs.items.map((r) => r.item)} />
        </section>
      )}

      {styles.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2>スタイルから探す</h2>
            <Link to="/styles" className="more">
              スタイルの地図を見る →
            </Link>
          </div>
          <div className="style-row">
            {styles.map((s) => (
              <Link key={s.id} to={`/styles/${s.id}`} className="style-chip">
                <div className="style-thumbs">
                  {s.sample_images.slice(0, 3).map((u) => (
                    <img key={u} src={imageUrl(u)} alt="" loading="lazy" />
                  ))}
                </div>
                <span>{s.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <div className="section-head">
          <h2>新着の出品</h2>
          <div className="tabs">
            {["", ...CATEGORIES].map((c) => (
              <button key={c} className={`tab ${category === c ? "tab-active" : ""}`} onClick={() => setCategory(c)}>
                {c || "すべて"}
              </button>
            ))}
          </div>
        </div>
        <ItemGrid items={items} />
      </section>
    </div>
  );
}
