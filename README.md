# Wornly（ウォーンリー）フロントエンド — 好きな雰囲気を、AI が覚えておくフリマ

UTokyo Tech Club ハッカソン 2026（テーマ「次世代フリマアプリ」、AI コース）の提出物のフロントエンドです。

- 公開先（Vercel）：https://wornly-two.vercel.app
- バックエンドのリポジトリ：https://github.com/ayumi1745-arch/wornly-backend （機能・設計・AI の説明もこちら）

## 技術

React + TypeScript + Vite、React Router。状態は React の Context（ログイン）と各ページの state で持つ。

## 画面

| パス | 画面 |
|---|---|
| `/` | トップ（スクショを置く・あなたへのおすすめ・スタイル・新着） |
| `/search/image` | スクショ検索の結果（服ごとのタブ・似ている度） |
| `/search?q=` | 言葉で探す |
| `/items/:id` | 商品詳細（購入・いいね・似ている服） |
| `/sell` | 出品（写真 → AI の下書き → 直して出品） |
| `/styles`, `/styles/:id` | スタイルの地図、スタイル別の一覧 |
| `/mypage` | 出品・購入・いいね |
| `/login`, `/signup` | ログイン・登録 |

## 手元で動かす

```bash
npm install
npm run dev        # http://localhost:5173 （バックエンドは http://localhost:8000 を見る）
```

公開先では、ビルド時の環境変数 `VITE_API_BASE` にバックエンドの URL を入れる。
