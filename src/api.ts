// バックエンド（FastAPI）とのやりとり。型は backend/app/schemas.py と合わせる。
export const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined) ?? "http://localhost:8000";

export type User = { id: number; name: string };
export type Me = User & { email: string };
export type ClusterRef = { id: number; name: string };
export type Item = {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  colors: string[];
  style_tags: string[];
  image_url: string;
  status: "on_sale" | "sold";
  seller: User;
  cluster: ClusterRef | null;
  like_count: number;
  liked: boolean;
  created_at: string;
};
export type ScoredItem = { item: Item; score: number };
export type PriceSuggestion = { price: number; low: number; high: number; model_mae: number };
export type Draft = {
  image_id: number;
  image_url: string;
  title: string;
  description: string;
  category: string;
  colors: string[];
  style_tags: string[];
  search_text: string;
  price: PriceSuggestion;
  style: ClusterRef | null;
};
export type Piece = { category: string; name: string; colors: string[]; style_tags: string[]; results: ScoredItem[] };
export type ImageSearchResult = { summary: string; pieces: Piece[] };
export type Style = {
  id: number;
  name: string;
  description: string;
  x: number;
  y: number;
  item_count: number;
  sample_images: string[];
};
export type MapPoint = { id: number; x: number; y: number; cluster_id: number | null; image_url: string; title: string; price: number };
export type Recommendations = { reason: string; personalized: boolean; items: ScoredItem[] };
export type Purchase = { id: number; item: Item; created_at: string };
export type ShelfShot = { id: number; thumb: string; status: "ok" | "no_clothes" | "failed"; pieces: { category: string }[]; created_at: string };

export const CATEGORIES = ["ワンピース", "トップス", "ニット・スウェット", "アウター", "パンツ", "スカート"];

const TOKEN_KEY = "wornly_token";
export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const token = tokenStore.get();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !(init.body instanceof FormData)) headers.set("Content-Type", "application/json");
  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  if (!res.ok) {
    let message = "うまくいきませんでした。時間をおいてもう一度お試しください";
    try {
      const body = await res.json();
      if (typeof body.detail === "string") message = body.detail;
    } catch {
      /* 本文が JSON でないときは決まった文を出す */
    }
    throw new ApiError(res.status, message);
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

const fileForm = (file: File) => {
  const fd = new FormData();
  fd.append("file", file);
  return fd;
};

export const api = {
  signup: (email: string, name: string, password: string) =>
    request<{ token: string; user: Me }>("/auth/signup", { method: "POST", body: JSON.stringify({ email, name, password }) }),
  login: (email: string, password: string) =>
    request<{ token: string; user: Me }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  me: () => request<Me>("/auth/me"),

  items: (params: Record<string, string | number | undefined> = {}) => {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => v !== undefined && v !== "" && q.set(k, String(v)));
    return request<Item[]>(`/items?${q}`);
  },
  item: (id: number) => request<Item>(`/items/${id}`),
  similar: (id: number) => request<ScoredItem[]>(`/items/${id}/similar`),
  draft: (file: File) => request<Draft>("/items/draft", { method: "POST", body: fileForm(file) }),
  createItem: (body: Omit<Draft, "image_url" | "price" | "style"> & { price: number }) =>
    request<Item>("/items", { method: "POST", body: JSON.stringify(body) }),
  deleteItem: (id: number) => request<void>(`/items/${id}`, { method: "DELETE" }),
  purchase: (id: number) => request<Purchase>(`/items/${id}/purchase`, { method: "POST" }),
  like: (id: number) => request<Item>(`/items/${id}/like`, { method: "POST" }),

  myListings: () => request<Item[]>("/me/listings"),
  myPurchases: () => request<Purchase[]>("/me/purchases"),
  myLikes: () => request<Item[]>("/me/likes"),

  searchImage: (file: File) => request<ImageSearchResult>("/search/image", { method: "POST", body: fileForm(file) }),
  searchText: (q: string) => request<ScoredItem[]>(`/search/text?q=${encodeURIComponent(q)}`),

  recommendations: () => request<Recommendations>("/recommendations"),
  shelf: () => request<ShelfShot[]>("/shelf"),
  addToShelf: (file: File) => request<ShelfShot>("/shelf", { method: "POST", body: fileForm(file) }),
  removeFromShelf: (id: number) => request<void>(`/shelf/${id}`, { method: "DELETE" }),
  styles: () => request<Style[]>("/styles"),
  styleMap: () => request<MapPoint[]>("/styles/map"),
};

export const imageUrl = (url: string) => (url.startsWith("/") ? `${API_BASE}${url}` : url);
export const yen = (n: number) => `¥${n.toLocaleString("ja-JP")}`;
