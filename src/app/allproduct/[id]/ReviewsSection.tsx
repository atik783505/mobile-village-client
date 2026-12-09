'use client';

import { useState } from 'react';
import { useSession } from '@/lib/auth-client';
import { Star } from 'lucide-react';
import type { ReviewData } from '@/types';
import Spinner from '@/components/ui/Spinner';
import { addReviewAction } from '@/lib/actions/product';
import { ADMIN_NOTICE } from '@/lib/role-client';
import { friendlyError } from '@/lib/friendly-error';

function Stars({ rating, interactive = false, onRate }: { rating: number; interactive?: boolean; onRate?: (n: number) => void }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={`w-4 h-4 transition-colors ${s <= rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-200'} ${interactive ? 'cursor-pointer hover:text-amber-300' : ''}`}
          onClick={() => interactive && onRate?.(s)}
        />
      ))}
    </div>
  );
}

export default function ReviewsSection({
  productId, reviews, avgRating,
}: { productId: string; reviews: ReviewData[]; avgRating: number | null }) {
  const { data: session } = useSession();
  const user = session?.user as any;
  const isAdmin = user?.role === 'admin';

  const [list, setList]     = useState<ReviewData[]>(reviews);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');

  const avg = list.length > 0
    ? list.reduce((s, r) => s + r.rating, 0) / list.length
    : avgRating;

  const existing = user ? list.find((r) => r.user.id === user.id) : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) { setError('Please select a rating.'); return; }
    setLoading(true); setError('');

    try {
      const res = await addReviewAction(productId, rating, comment || undefined);
      if (!res.success || !res.data) { setError(friendlyError(res.message, 'Review submit kora jayni.')); }
      else {
        setList((prev) => {
          const idx = prev.findIndex((r) => r.user.id === user.id);
          const updated = { ...res.data!, user: { id: user.id, name: user.name, image: user.image } };
          return idx >= 0 ? prev.map((r, i) => i === idx ? updated : r) : [updated, ...prev];
        });
        setRating(0); setComment('');
      }
    } catch { setError('Something went wrong.'); }
    setLoading(false);
  };

  return (
    <div className="border-t border-gray-100 bg-gray-50/50 p-6 sm:p-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-gray-900">
          Reviews & Ratings
          {list.length > 0 && (
            <span className="ml-2 text-sm font-normal text-gray-500">({list.length})</span>
          )}
        </h2>
        {avg != null && (
          <div className="flex items-center gap-2">
            <Stars rating={Math.round(avg)} />
            <span className="text-sm font-semibold text-gray-700">{avg.toFixed(1)} / 5</span>
          </div>
        )}
      </div>

      {isAdmin && (
        <p className="rounded-2xl border border-gray-100 bg-white px-5 py-4 text-sm text-gray-500">
          {ADMIN_NOTICE} Review shudhu customer-ra dite paren.
        </p>
      )}

      {/* Write review — logged-in non-admin users */}
      {session?.user && !isAdmin && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
          <h3 className="text-sm font-bold text-gray-900">
            {existing ? 'Update your review' : 'Write a review'}
          </h3>
          <div>
            <p className="text-xs text-gray-500 mb-1.5">Your rating</p>
            <Stars rating={rating || existing?.rating || 0} interactive onRate={setRating} />
          </div>
          <textarea
            rows={3}
            placeholder="Share your experience (only customers with a delivered order can review)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
          <button
            type="submit" disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 disabled:opacity-60 transition-colors"
          >
            {loading && <Spinner size="sm" color="white" />}
            {loading ? 'Submitting…' : existing ? 'Update' : 'Submit Review'}
          </button>
        </form>
      )}

      {/* Reviews list */}
      {list.length === 0 ? (
        <p className="text-sm text-gray-400">No reviews yet. Be the first to review!</p>
      ) : (
        <div className="space-y-4">
          {list.map((review) => (
            <div key={review.id} className="bg-white rounded-2xl border border-gray-100 p-5 space-y-2">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-xs font-bold text-emerald-700 shrink-0">
                    {review.user.name?.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{review.user.name}
                      {review.verifiedPurchase && <span className="ml-2 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold align-middle">Verified Purchase</span>}
                    </p>
                    <Stars rating={review.rating} />
                  </div>
                </div>
                <span className="text-xs text-gray-400">
                  {new Date(review.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>
              {review.comment && <p className="text-sm text-gray-600 leading-relaxed">{review.comment}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
