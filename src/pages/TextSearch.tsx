import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api, type ScoredItem } from "../api";
import { ItemGrid, Loading } from "../components";

export default function TextSearch() {
  const q = useSearchParams()[0].get("q") ?? "";
  const [results, setResults] = useState<ScoredItem[] | null>(null);
  useEffect(() => {
    setResults(null);
    if (q) api.searchText(q).then(setResults).catch(() => setResults([]));
  }, [q]);
  return (
    <div>
      <h1 className="page-title">「{q}」に近い服</h1>
      <p className="muted">言葉の意味で探しています。ぴったりの単語が商品名になくても見つかります。</p>
      <div className="section">
        {results ? <ItemGrid items={results.map((r) => r.item)} scores={results.map((r) => r.score)} /> : <Loading label="探しています…" />}
      </div>
    </div>
  );
}
