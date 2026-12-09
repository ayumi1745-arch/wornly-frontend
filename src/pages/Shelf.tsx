import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api, type ShelfShot } from "../api";
import { ErrorText, ImageDrop, Loading } from "../components";

// 好きの棚：好きな服のスクショを置いておく場所。読み取った好みは画面に出さず、おすすめにだけ使う。
const STATUS_NOTE: Record<ShelfShot["status"], string | null> = {
  ok: null,
  no_clothes: "服が見つかりませんでした",
  failed: "読み取れませんでした。外して、もう一度置いてください",
};

export default function Shelf() {
  const location = useLocation();
  const navigate = useNavigate();
  const [shots, setShots] = useState<ShelfShot[] | null>(null);
  const [queue, setQueue] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    api.shelf().then(setShots).catch((e) => setError(e.message));
  }, []);

  const upload = useCallback(async (files: File[]) => {
    setError(null);
    setQueue({ done: 0, total: files.length });
    // 1 枚ずつ順に送る（AI の読み取りに 1 枚数秒かかるため、進み具合を見せる）
    for (let i = 0; i < files.length; i++) {
      try {
        const shot = await api.addToShelf(files[i]);
        setShots((prev) => [shot, ...(prev ?? [])]);
      } catch (e) {
        setError((e as Error).message);
        break;
      }
      setQueue({ done: i + 1, total: files.length });
    }
    setQueue(null);
  }, []);

  // トップページで置いたスクショを受け取る
  useEffect(() => {
    const files = (location.state as { files?: File[] } | null)?.files;
    if (files?.length && !started.current) {
      started.current = true;
      navigate(location.pathname, { replace: true, state: null });
      upload(files);
    }
  }, [location, navigate, upload]);

  const remove = async (id: number) => {
    await api.removeFromShelf(id);
    setShots((prev) => (prev ?? []).filter((s) => s.id !== id));
  };

  const count = shots?.filter((s) => s.status === "ok").length ?? 0;

  return (
    <div className="shelf-page">
      <div className="section-head">
        <div>
          <h1 className="page-title">好きの棚</h1>
          <p className="muted">
            Pinterest や Instagram で見つけた、好きな服のスクショを置いておく場所です。置くほど、おすすめがあなた好みになります。
          </p>
        </div>
        {count > 0 && (
          <Link to="/" className="button">
            おすすめを見る
          </Link>
        )}
      </div>

      <ImageDrop onFiles={upload} compact>
        <div className="drop-inner">
          <span className="drop-icon">＋</span>
          <strong>スクショを置く（何枚でも）</strong>
          <span className="muted">クリックして選ぶ・ドラッグ・貼り付けでも</span>
        </div>
      </ImageDrop>

      {queue && <Loading label={`AI が読み取っています… ${queue.done} / ${queue.total} 枚`} />}
      <ErrorText error={error} />

      {shots === null ? (
        <Loading label="読み込み中…" />
      ) : shots.length === 0 ? (
        <p className="muted shelf-empty">まだ何もありません。まずは 5 枚ほど置いてみてください。</p>
      ) : (
        <div className="shelf-grid">
          {shots.map((s) => (
            <figure key={s.id} className={`shelf-shot ${s.status !== "ok" ? "shelf-shot-ng" : ""}`}>
              <img src={s.thumb} alt="" />
              {STATUS_NOTE[s.status] && <figcaption>{STATUS_NOTE[s.status]}</figcaption>}
              <button className="shelf-remove" onClick={() => remove(s.id)} aria-label="棚から外す">
                ×
              </button>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}
