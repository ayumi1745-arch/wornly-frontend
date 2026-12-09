import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, ApiError, CATEGORIES, yen, type Draft } from "../api";
import { ErrorText, ImageDrop, Loading } from "../components";

export default function Sell() {
  const navigate = useNavigate();
  const [preview, setPreview] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [price, setPrice] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onFile = async (file: File) => {
    setPreview(URL.createObjectURL(file));
    setDraft(null);
    setError(null);
    setLoading(true);
    try {
      const d = await api.draft(file);
      setDraft(d);
      setPrice(d.price.price);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "読み取れませんでした");
    } finally {
      setLoading(false);
    }
  };

  const update = (patch: Partial<Draft>) => draft && setDraft({ ...draft, ...patch });

  const submit = async () => {
    if (!draft) return;
    setSaving(true);
    setError(null);
    try {
      const { image_id, title, description, category, colors, style_tags, search_text } = draft;
      const item = await api.createItem({ image_id, title, description, category, colors, style_tags, search_text, price });
      navigate(`/items/${item.id}`);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "出品できませんでした");
      setSaving(false);
    }
  };

  return (
    <div className="sell">
      <h1 className="page-title">出品する</h1>
      <p className="muted">服の写真を置くと、AI が商品名・説明・カテゴリ・スタイルと、売れそうな値段を下書きします。</p>
      <div className="sell-layout">
        <ImageDrop onFile={onFile} compact={!!preview}>
          {preview ? (
            <img src={preview} alt="出品する服" className="search-preview" />
          ) : (
            <div className="drop-inner">
              <span className="drop-icon">＋</span>
              <strong>服の写真を置く</strong>
            </div>
          )}
        </ImageDrop>

        <div className="sell-form">
          {loading && <Loading label="AI が写真から下書きを作っています…" />}
          <ErrorText error={error} />
          {draft && (
            <>
              <div className="ai-note">AI が下書きしました。違うところは直してから出品してください。</div>
              <label>
                商品名
                <input value={draft.title} maxLength={100} onChange={(e) => update({ title: e.target.value })} />
              </label>
              <label>
                商品の説明
                <textarea rows={4} value={draft.description} onChange={(e) => update({ description: e.target.value })} />
              </label>
              <label>
                カテゴリ
                <select value={draft.category} onChange={(e) => update({ category: e.target.value })}>
                  {CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <div className="tags">
                {draft.colors.map((c) => (
                  <span key={c} className="tag">
                    {c}
                  </span>
                ))}
                {draft.style_tags.map((t) => (
                  <span key={t} className="tag tag-accent">
                    {t}
                  </span>
                ))}
                {draft.style && <span className="tag tag-dark">スタイル：{draft.style.name}</span>}
              </div>

              <div className="price-box">
                <p className="eyebrow">AI の価格の提案</p>
                <p className="price-suggest">
                  {yen(draft.price.price)}
                  <span className="muted small">
                    （目安 {yen(draft.price.low)}〜{yen(draft.price.high)}）
                  </span>
                </p>
                <p className="muted small">
                  似た服の実際の価格から学習したモデルの予測です（平均の誤差 {yen(draft.price.model_mae)} ほど）。
                </p>
                <label>
                  販売価格
                  <input type="number" min={300} step={100} value={price} onChange={(e) => setPrice(Number(e.target.value))} />
                </label>
              </div>

              <button className="button button-wide" onClick={submit} disabled={saving || price < 300 || !draft.title.trim()}>
                {saving ? "出品しています…" : `${yen(price)} で出品する`}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
