"use client";

import { useState, useEffect } from "react";
import type { Review } from "@/data/stores";

interface BranchReviewsProps {
  reviews: Review[];
  storeSlug: string;
  storeName: string;
}

function StarRating({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill={star <= rating ? "#ea3131" : "none"}
          stroke={star <= rating ? "#ea3131" : "#d0d0d0"}
          strokeWidth="1.5"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </div>
  );
}

export default function BranchReviews({ reviews: initialReviews, storeSlug, storeName }: BranchReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [showForm, setShowForm] = useState(false);
  const [newReview, setNewReview] = useState({ name: "", rating: 5, comment: "" });
  const [submitted, setSubmitted] = useState(false);

  const storageKey = `hf_reviews_${storeSlug}`;

  // Load local reviews
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      try {
        const stored = localStorage.getItem(storageKey);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (!cancelled && Array.isArray(parsed)) {
            setReviews([...parsed, ...initialReviews]);
          }
        }
      } catch {
        // ignore
      }
    }, 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [storageKey, initialReviews]);

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.name.trim() || !newReview.comment.trim()) return;

    const review: Review = {
      id: `local-${Date.now()}`,
      name: newReview.name.trim(),
      rating: newReview.rating,
      comment: newReview.comment.trim(),
      date: new Date().toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }),
    };

    // Save to localStorage
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || "[]");
      stored.unshift(review);
      localStorage.setItem(storageKey, JSON.stringify(stored));
    } catch {
      // ignore
    }

    setReviews([review, ...reviews]);
    setNewReview({ name: "", rating: 5, comment: "" });
    setShowForm(false);
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div className="mt-8">
      {/* Summary */}
      <div className="flex items-center gap-6 mb-8 p-6 bg-white border border-neutral-200">
        <div className="text-center">
          <p className="font-druk text-[36px] md:text-[42px] text-black font-bold leading-none">{avgRating.toFixed(1)}</p>
          <StarRating rating={Math.round(avgRating)} size={16} />
          <p className="font-suisse text-[12px] text-black/40 mt-1">{reviews.length} đánh giá</p>
        </div>
        <div className="flex-1">
          <div className="space-y-1.5">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = reviews.filter((r) => r.rating === star).length;
              const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
              return (
                <div key={star} className="flex items-center gap-2">
                  <span className="font-suisse text-[11px] text-black/40 w-3">{star}</span>
                  <div className="flex-1 h-2 bg-neutral-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#ea3131] rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="font-suisse text-[11px] text-black/40 w-6 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="font-druk-wide text-[11px] tracking-[0.15em] bg-black text-white px-5 py-3 hover:bg-black/80 transition-all uppercase shrink-0"
        >
          {showForm ? "HỦY" : "VIẾT ĐÁNH GIÁ"}
        </button>
      </div>

      {/* Write Review Form */}
      {showForm && (
        <form onSubmit={handleSubmitReview} className="bg-white border border-neutral-200 p-6 mb-8">
          {submitted && (
            <div className="bg-green-50 border border-green-200 p-3 mb-4">
              <p className="font-suisse text-[13px] text-green-700">Cảm ơn bạn đã đánh giá!</p>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="font-druk-wide text-[10px] tracking-[0.15em] text-black/50 uppercase block mb-1">TÊN CỦA BẠN</label>
              <input
                type="text"
                value={newReview.name}
                onChange={(e) => setNewReview((p) => ({ ...p, name: e.target.value }))}
                className="w-full border border-neutral-300 px-3 py-2 text-sm text-black outline-none focus:border-black transition-colors font-suisse"
                placeholder="Nguyễn Văn A"
                required
              />
            </div>
            <div>
              <label className="font-druk-wide text-[10px] tracking-[0.15em] text-black/50 uppercase block mb-1">ĐÁNH GIÁ</label>
              <div className="flex items-center gap-1 pt-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setNewReview((p) => ({ ...p, rating: star }))}
                    className="p-0.5"
                  >
                    <svg
                      width="28" height="28" viewBox="0 0 24 24"
                      fill={star <= newReview.rating ? "#ea3131" : "none"}
                      stroke={star <= newReview.rating ? "#ea3131" : "#d0d0d0"}
                      strokeWidth="1.5"
                      className="transition-all hover:scale-110"
                    >
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-4">
            <label className="font-druk-wide text-[10px] tracking-[0.15em] text-black/50 uppercase block mb-1">NHẬN XÉT</label>
            <textarea
              value={newReview.comment}
              onChange={(e) => setNewReview((p) => ({ ...p, comment: e.target.value }))}
              rows={3}
              className="w-full border border-neutral-300 px-3 py-2 text-sm text-black outline-none focus:border-black transition-colors font-suisse resize-none"
              placeholder="Chia sẻ trải nghiệm của bạn tại..."
              required
            />
          </div>
          <button type="submit" className="font-druk-wide text-[11px] tracking-[0.15em] bg-black text-white px-6 py-3 hover:bg-black/80 transition-all uppercase mt-4">
            GỬI ĐÁNH GIÁ
          </button>
        </form>
      )}

      {/* Review List */}
      <div className="space-y-4">
        {reviews.slice(0, 10).map((review) => (
          <div key={review.id} className="bg-white p-5 md:p-6 border border-neutral-200">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-black/5 flex items-center justify-center">
                    <span className="font-druk text-[14px] text-black font-bold">{review.name.charAt(0).toUpperCase()}</span>
                  </div>
                  <div>
                    <p className="font-suisse text-[14px] text-black font-semibold">{review.name}</p>
                    <StarRating rating={review.rating} size={12} />
                  </div>
                </div>
              </div>
              <span className="font-suisse text-[11px] text-black/30 shrink-0">{review.date}</span>
            </div>
            <p className="font-suisse text-[14px] leading-[22px] text-black/60 mt-3">{review.comment}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
