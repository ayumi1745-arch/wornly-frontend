import { useEffect, useState } from "react";
import { api, type Item, type Purchase } from "../api";
import { useAuth } from "../auth";
import { ItemGrid } from "../components";

type Tab = "listings" | "purchases" | "likes";

export default function MyPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>("listings");
  const [listings, setListings] = useState<Item[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [likes, setLikes] = useState<Item[]>([]);

  useEffect(() => {
    api.myListings().then(setListings);
    api.myPurchases().then(setPurchases);
    api.myLikes().then(setLikes);
  }, []);

  const items = tab === "listings" ? listings : tab === "purchases" ? purchases.map((p) => p.item) : likes;
  return (
    <div>
      <h1 className="page-title">{user?.name} さんのページ</h1>
      <div className="tabs">
        <button className={`tab ${tab === "listings" ? "tab-active" : ""}`} onClick={() => setTab("listings")}>
          出品した服（{listings.length}）
        </button>
        <button className={`tab ${tab === "purchases" ? "tab-active" : ""}`} onClick={() => setTab("purchases")}>
          買った服（{purchases.length}）
        </button>
        <button className={`tab ${tab === "likes" ? "tab-active" : ""}`} onClick={() => setTab("likes")}>
          いいね（{likes.length}）
        </button>
      </div>
      <div className="section">
        <ItemGrid items={items} />
      </div>
    </div>
  );
}
