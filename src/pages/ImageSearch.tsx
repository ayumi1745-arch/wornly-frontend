import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { api, ApiError, type ImageSearchResult } from "../api";
import { ErrorText, ImageDrop, ItemGrid, Loading } from "../components";
import { searchStore } from "../searchStore";

export default function ImageSearch() {
  const location = useLocation();
  const stored = searchStore.get();
  const [preview, setPreview] = useState<string | null>(stored?.preview ?? null);
  const [result, setResult] = useState<ImageSearchResult | null>(stored?.result ?? null);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (file: File) => {
    const url = URL.createObjectURL(file);
    setPreview(url);
    setResult(null);
    setError(null);
    setActive(0);
    setLoading(true);
    try {
      const r = await api.searchImage(file);
      setResult(r);
      searchStore.set({ preview: url, result: r });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "検索できませんでした");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const file = (location.state as { file?: File } | null)?.file;
    if (file) {
      window.history.replaceState({}, "");
      run(file);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const piece = result?.pieces[active];

  return (
    <div className="search-layout">
      <aside className="search-side">
        <ImageDrop onFile={run} compact>
          {preview ? <img src={preview} alt="検索した画像" className="search-preview" /> : <div className="drop-inner">スクショを置く</div>}
        </ImageDrop>
        <p className="muted small">別の画像で探すときは、上をクリック</p>
        {result && (
          <div className="analysis">
            <p className="eyebrow">AI が読み取った雰囲気</p>
            <p className="analysis-summary">{result.summary}</p>
          </div>
        )}
      </aside>

      <section className="search-main">
        {loading && <Loading label="AI が服を読み取っています…（10 秒ほど）" />}
        <ErrorText error={error} />
        {result && (
          <>
            <div className="piece-tabs">
              {result.pieces.map((p, i) => (
                <button key={i} className={`piece-tab ${i === active ? "piece-tab-active" : ""}`} onClick={() => setActive(i)}>
                  <span className="piece-cat">{p.category}</span>
                  <span>{p.name}</span>
                </button>
              ))}
            </div>
            {piece && (
              <>
                <div className="tags">
                  {piece.colors.map((c) => (
                    <span key={c} className="tag">
                      {c}
                    </span>
                  ))}
                  {piece.style_tags.map((t) => (
                    <span key={t} className="tag tag-accent">
                      {t}
                    </span>
                  ))}
                </div>
                <ItemGrid items={piece.results.map((r) => r.item)} scores={piece.results.map((r) => r.score)} />
              </>
            )}
          </>
        )}
        {!loading && !result && !error && <p className="muted">Pinterest やインスタのスクショを置くと、似た服が並びます。</p>}
      </section>
    </div>
  );
}
