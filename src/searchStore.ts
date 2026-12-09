// スクショ検索の画像と結果を、ページをまたいで持つ（商品を見て戻っても結果が消えないように）
import type { ImageSearchResult } from "./api";

type Stored = { preview: string; result: ImageSearchResult | null };
let current: Stored | null = null;

export const searchStore = {
  get: () => current,
  set: (v: Stored) => {
    current = v;
  },
};
