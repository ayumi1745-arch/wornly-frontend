import type { ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth";
import { Header, Loading } from "./components";
import AuthPage from "./pages/Auth";
import Home from "./pages/Home";
import ImageSearch from "./pages/ImageSearch";
import ItemDetail from "./pages/ItemDetail";
import MyPage from "./pages/MyPage";
import Sell from "./pages/Sell";
import Shelf from "./pages/Shelf";
import { StyleDetail, StyleMap } from "./pages/Styles";
import TextSearch from "./pages/TextSearch";

function RequireLogin({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <Loading label="読み込み中…" />;
  return user ? children : <Navigate to="/login" state={{ from: location.pathname }} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Header />
        <main className="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/search/image" element={<ImageSearch />} />
            <Route path="/search" element={<TextSearch />} />
            <Route path="/items/:id" element={<ItemDetail />} />
            <Route path="/styles" element={<StyleMap />} />
            <Route path="/styles/:id" element={<StyleDetail />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/signup" element={<AuthPage mode="signup" />} />
            <Route path="/sell" element={<RequireLogin><Sell /></RequireLogin>} />
            <Route path="/shelf" element={<RequireLogin><Shelf /></RequireLogin>} />
            <Route path="/mypage" element={<RequireLogin><MyPage /></RequireLogin>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <footer className="footer">Wornly — UTTC Hackathon 2026 ／ 商品データは Amazon Reviews 2023（McAuley Lab）のデモ用データです</footer>
      </BrowserRouter>
    </AuthProvider>
  );
}
