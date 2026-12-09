import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ApiError } from "../api";
import { useAuth } from "../auth";
import { ErrorText } from "../components";

export default function AuthPage({ mode }: { mode: "login" | "signup" }) {
  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const state = useLocation().state as { from?: string; files?: File[] } | null;
  const from = state?.from ?? "/";
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === "login") await login(email, password);
      else await signup(email, name, password);
      // トップページでスクショを置いてから登録した人は、そのまま好きの棚へ
      if (state?.files?.length) navigate("/shelf", { replace: true, state: { files: state.files } });
      else navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "うまくいきませんでした");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="auth" onSubmit={submit}>
      <h1 className="page-title">{mode === "login" ? "ログイン" : "アカウントを作る"}</h1>
      {mode === "signup" && (
        <label>
          表示名
          <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={50} />
        </label>
      )}
      <label>
        メールアドレス
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
      </label>
      <label>
        パスワード{mode === "signup" && <span className="muted small">（8 文字以上）</span>}
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={mode === "signup" ? 8 : undefined}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
        />
      </label>
      <ErrorText error={error} />
      <button className="button button-wide" disabled={busy}>
        {busy ? "お待ちください…" : mode === "login" ? "ログイン" : "登録する"}
      </button>
      <p className="muted small center">
        {mode === "login" ? (
          <>
            はじめての方は <Link to="/signup" state={{ from }}>アカウントを作る</Link>
          </>
        ) : (
          <>
            登録済みの方は <Link to="/login" state={{ from }}>ログイン</Link>
          </>
        )}
      </p>
    </form>
  );
}
