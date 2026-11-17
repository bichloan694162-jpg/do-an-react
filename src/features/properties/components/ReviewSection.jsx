import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, Send } from 'lucide-react';
import { reviewService } from '../../../services/apiServices';
import { useToast } from '../../../context/ToastContext';

const ReviewSection = ({ propertyId, currentUser, onRequireAuth }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [authorName, setAuthorName] = useState(currentUser?.name || '');
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    if (currentUser?.name && !authorName) {
      setAuthorName(currentUser.name);
    }
  }, [currentUser, authorName]);

  // Fetch reviews using Axios API
  useEffect(() => {
    let isMounted = true;
    const fetchReviews = async () => {
      try {
        setLoading(true);
        const res = await reviewService.getByProperty(propertyId);
        if (isMounted && res.success) {
          setReviews(res.data);
        }
      } catch (err) {
        console.error('Lỗi tải đánh giá:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchReviews();
    return () => {
      isMounted = false;
    };
  }, [propertyId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      addToast('Vui lòng viết nội dung đánh giá!', 'warning');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        propertyId: Number(propertyId),
        userName: authorName.trim() || 'Khách thuê ẩn danh',
        userAvatar: currentUser?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${authorName}`,
        rating: Number(rating),
        comment: comment.trim()
      };

      const res = await reviewService.create(payload);
      if (res.success) {
        setReviews([res.data, ...reviews]);
        setComment('');
        addToast('Gửi đánh giá thành công! Cảm ơn bạn.', 'success');
      }
    } catch (err) {
      addToast(err?.message || 'Có lỗi khi gửi đánh giá!', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const avgRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + (r.rating || 5), 0) / reviews.length).toFixed(1)
    : '5.0';

  return (
    <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-gray-100 gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-amber-50 text-amber-500 rounded-2xl">
            <Star size={24} className="fill-amber-400" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900 flex items-center space-x-2">
              <span>Đánh giá & Trải nghiệm thực tế</span>
              <span className="text-base font-extrabold text-amber-500 bg-amber-50 px-2.5 py-0.5 rounded-lg border border-amber-200">
                ★ {avgRating}
              </span>
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Từ {reviews.length} khách thuê đã trải nghiệm và ký hợp đồng
            </p>
          </div>
        </div>
      </div>

      {/* Review List */}
      <div className="space-y-4 mb-8">
        {loading ? (
          <div className="py-6 text-center text-sm text-gray-400">Đang tải đánh giá qua Axios API...</div>
        ) : reviews.length === 0 ? (
          <div className="py-8 text-center text-gray-400 text-sm bg-gray-50 rounded-2xl">
            Chưa có đánh giá nào cho căn nhà này. Hãy là người đầu tiên chia sẻ cảm nhận!
          </div>
        ) : (
          reviews.map((rev) => (
            <div key={rev.id} className="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <img
                    src={rev.userAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${rev.userName}`}
                    alt={rev.userName}
                    className="w-9 h-9 rounded-full object-cover border border-gray-200"
                  />
                  <div>
                    <h5 className="font-bold text-sm text-gray-900">{rev.userName}</h5>
                    <span className="text-[11px] text-gray-400">{rev.date}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={14}
                      className={i < rev.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}
                    />
                  ))}
                </div>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed pl-12">{rev.comment}</p>
            </div>
          ))
        )}
      </div>

      {/* Submit Form */}
      <form onSubmit={handleSubmit} className="bg-blue-50/50 border border-blue-100 rounded-2xl p-5 space-y-4">
        <h4 className="font-bold text-sm text-gray-800 flex items-center space-x-2">
          <MessageSquare size={16} className="text-blue-600" />
          <span>Để lại đánh giá của bạn (Xử lý qua Axios API)</span>
        </h4>

        {/* Star Selection */}
        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold text-gray-600">Đánh giá sao:</span>
          <div className="flex items-center space-x-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                type="button"
                key={star}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="p-1 hover:scale-110 transition"
              >
                <Star
                  size={20}
                  className={
                    star <= (hoverRating || rating)
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-gray-300'
                  }
                />
              </button>
            ))}
          </div>
          <span className="text-xs font-bold text-amber-600">({rating} sao)</span>
        </div>

        {/* Author Name */}
        <div>
          <input
            type="text"
            placeholder="Họ và tên người đánh giá"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            className="w-full text-sm p-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-medium"
          />
        </div>

        {/* Comment input */}
        <div>
          <textarea
            rows={3}
            placeholder="Chia sẻ nhận xét thực tế về căn nhà, không gian sống, an ninh, chủ nhà..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full text-sm p-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-normal"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-xl flex items-center space-x-2 transition shadow-md shadow-blue-500/20 disabled:opacity-50"
        >
          <Send size={14} />
          <span>{submitting ? 'Đang gửi...' : 'Gửi nhận xét'}</span>
        </button>
      </form>
    </div>
  );
};

export default ReviewSection;
