import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  Star, MapPin, Check, 
  ShieldCheck, Phone, Clock, 
  FileText, Sparkles, Copy, CheckCheck, 
  ArrowLeft, Bed, Bath, Maximize2, 
  AlertCircle, Share2, Heart, Award, Trash2
} from 'lucide-react';
import PaymentModal from '../bookings/components/PaymentModal';
import ReviewSection from './components/ReviewSection';
import { propertyService, wishlistService } from '../../services/apiServices';
import { useToast } from '../../context/ToastContext';

const PropertyDetail = ({ currentUser, onRequireAuth, onAddBooking }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);

  // Form states cho thuê dài hạn
  const [rentalMonths, setRentalMonths] = useState(6);
  const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' | 'full'
  const [moveInOption, setMoveInOption] = useState('Dọn vào ngay trong tuần này');
  const [guests, setGuests] = useState(1);
  const [customerName, setCustomerName] = useState(currentUser?.name || '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || '');
  const [specialNote, setSpecialNote] = useState('');
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  // Load property using Axios API
  useEffect(() => {
    let isMounted = true;
    const fetchProperty = async () => {
      try {
        setLoading(true);
        const res = await propertyService.getById(id);
        if (isMounted && res.success) {
          setProperty(res.data);
        }
      } catch (err) {
        console.error('Lỗi khi tải chi tiết căn nhà:', err);
        addToast('Không tìm thấy căn nhà được yêu cầu!', 'error');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchProperty();
    return () => {
      isMounted = false;
    };
  }, [id, addToast]);

  useEffect(() => {
    if (currentUser?.name && !customerName) {
      setCustomerName(currentUser.name);
    }
    if (currentUser?.phone && !customerPhone) {
      setCustomerPhone(currentUser.phone);
    }
  }, [currentUser, customerName, customerPhone]);

  // Check wishlist status
  useEffect(() => {
    const checkWishlist = async () => {
      try {
        const res = await wishlistService.getAll();
        if (res.success && Array.isArray(res.data)) {
          setIsFavorite(res.data.includes(Number(id)));
        }
      } catch (e) {
        // ignore
      }
    };
    checkWishlist();
  }, [id]);

  const handleToggleFavorite = async () => {
    try {
      const res = await wishlistService.toggle(Number(id));
      if (res.success) {
        setIsFavorite(res.isAdded);
        addToast(res.message, 'success');
      }
    } catch (err) {
      addToast('Lỗi cập nhật yêu thích', 'error');
    }
  };

  const handleCopyPhone = () => {
    if (property?.hostPhone) {
      navigator.clipboard.writeText(property.hostPhone);
      setCopiedPhone(true);
      addToast('Đã sao chép số điện thoại chủ nhà!', 'info');
      setTimeout(() => setCopiedPhone(false), 2500);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    addToast('Đã sao chép đường link căn hộ này!', 'info');
  };

  // CHỈ CHỦ NHÀ ĐĂNG BÀI MỚI ĐƯỢC QUYỀN XÓA (NGƯỜI THUÊ KHÔNG ĐƯỢC XÓA)
  const isOwner = currentUser && currentUser.role === 'host' && property && (
    (property.creatorId && String(property.creatorId) === String(currentUser.id)) ||
    (property.creatorEmail && currentUser.email && property.creatorEmail.toLowerCase() === currentUser.email.toLowerCase())
  );

  const handleDeleteProperty = async () => {
    if (!currentUser || currentUser.role !== 'host') {
      addToast('Tài khoản Người thuê không có quyền xóa bài đăng!', 'error');
      return;
    }

    if (!isOwner) {
      addToast('Bạn không có quyền xóa bài đăng này! Chỉ người đăng bài mới được xóa.', 'error');
      return;
    }

    if (window.confirm('Bạn có chắc chắn muốn xóa bài đăng này của bạn không? Thao tác này sẽ gỡ bài đăng khỏi hệ thống.')) {
      try {
        const res = await propertyService.delete(property.id);
        if (res.success) {
          addToast(res.message || 'Đã xóa bài đăng của bạn thành công!', 'info');
          navigate('/');
        }
      } catch (err) {
        addToast(err?.response?.data?.message || err?.message || 'Lỗi khi xóa bài đăng!', 'error');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-500 font-medium">Đang tải dữ liệu căn hộ từ hệ thống Axios API...</p>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <AlertCircle size={48} className="text-rose-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Không tìm thấy căn nhà này</h2>
        <p className="text-gray-500 mb-6">Mã tin đăng có thể đã hết hạn hoặc bị gỡ bởi chủ nhà.</p>
        <Link
          to="/"
          className="inline-flex items-center space-x-2 bg-blue-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-blue-700 transition"
        >
          <ArrowLeft size={18} />
          <span>Quay lại trang chủ</span>
        </Link>
      </div>
    );
  }

  const images = property.images && property.images.length > 0
    ? property.images
    : [property.img || 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80'];

  // Price calculations
  const monthlyPrice = property.price || 0;
  const depositAmount = property.deposit || monthlyPrice; // Cọc 1 tháng tiêu chuẩn

  const calculateTotalPayment = () => {
    if (billingCycle === 'monthly') {
      // Đợt đầu: 1 tháng tiền nhà + 1 tháng tiền cọc
      return monthlyPrice + depositAmount;
    } else {
      // Trọn gói: (Giá tháng * số tháng * 0.95) + cọc
      const discountedRent = Math.round(monthlyPrice * rentalMonths * 0.95);
      return discountedRent + depositAmount;
    }
  };

  const totalFirstPayment = calculateTotalPayment();

  const handleBookingSubmit = (e) => {
    e.preventDefault();

    if (!currentUser) {
      addToast('Vui lòng đăng nhập trước khi tiến hành ký hợp đồng!', 'warning');
      if (onRequireAuth) onRequireAuth();
      return;
    }

    if (!customerName.trim()) {
      addToast('Vui lòng nhập họ và tên người đứng tên thuê nhà!', 'warning');
      return;
    }

    if (!customerPhone.trim()) {
      addToast('Vui lòng nhập số điện thoại để chủ nhà liên hệ ký hợp đồng!', 'warning');
      return;
    }

    setIsPaymentOpen(true);
  };

  const handlePaymentSuccess = (paymentResult) => {
    const bookingPayload = {
      propertyId: property.id,
      propertyTitle: property.title,
      propertyImage: images[0],
      propertyLocation: property.location,
      propertyAddress: property.address || property.location,
      hostName: property.hostName || 'Chủ nhà chính chủ',
      hostPhone: property.hostPhone || '0988123456',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      rentalDuration: `${rentalMonths} tháng (Thuê dài hạn)`,
      rentalMonths: rentalMonths,
      billingCycle: billingCycle,
      billingCycleLabel: billingCycle === 'monthly' ? 'Thanh toán theo từng tháng' : `Trọn gói ${rentalMonths} tháng (Được giảm 5%)`,
      moveInOption: moveInOption,
      guests: guests,
      monthlyPrice: monthlyPrice,
      depositAmount: depositAmount,
      totalPrice: totalFirstPayment,
      specialNote: specialNote.trim(),
      paymentMethod: paymentResult.paymentMethod,
      paymentStatus: paymentResult.paymentStatus,
      transactionId: paymentResult.transactionId,
      paidAt: paymentResult.paidAt
    };

    if (onAddBooking) {
      onAddBooking(bookingPayload);
    }

    addToast('Ký hợp đồng và thanh toán thành công!', 'success');
    navigate('/my-bookings');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between mb-5">
        <Link
          to="/"
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-gray-500 hover:text-blue-600 transition"
        >
          <ArrowLeft size={16} />
          <span>Quay lại danh sách nhà</span>
        </Link>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleShare}
            className="flex items-center space-x-1.5 text-xs font-bold text-gray-600 hover:text-gray-900 bg-white border border-gray-200 px-3 py-1.5 rounded-xl hover:bg-gray-50 transition"
          >
            <Share2 size={14} />
            <span>Chia sẻ</span>
          </button>
          <button
            onClick={handleToggleFavorite}
            className={`flex items-center space-x-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border transition ${
              isFavorite
                ? 'bg-rose-50 text-rose-600 border-rose-200'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            <Heart size={14} className={isFavorite ? 'fill-rose-500 text-rose-500' : ''} />
            <span>{isFavorite ? 'Đã thích' : 'Lưu tin'}</span>
          </button>
        </div>
      </div>

      {/* Owner Control Banner: CHỈ NGƯỜI ĐĂNG BÀI MỚI CÓ QUYỀN XÓA */}
      {isOwner && (
        <div className="mb-6 bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border-2 border-emerald-300 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center space-x-3 text-emerald-900 text-xs sm:text-sm">
            <div className="w-9 h-9 bg-emerald-600 text-white rounded-xl flex items-center justify-center shrink-0 shadow-xs">
              <ShieldCheck size={20} />
            </div>
            <div>
              <p className="font-extrabold text-emerald-950">
                Bài đăng của bạn (Chính chủ)
              </p>
              <p className="text-xs text-emerald-700">
                Chỉ tài khoản của bạn mới có quyền quản lý và xóa bài đăng này khỏi hệ thống LongRent.
              </p>
            </div>
          </div>
          <button
            onClick={handleDeleteProperty}
            className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition shadow-md shadow-rose-500/20 flex items-center space-x-1.5 shrink-0 active:scale-95"
          >
            <Trash2 size={16} />
            <span>Xóa bài đăng này</span>
          </button>
        </div>
      )}

      {/* Title & Badges */}
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2 mb-2.5">
          <span className="bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-lg flex items-center shadow-xs">
            <Sparkles size={13} className="mr-1" /> Hợp đồng thuê dài hạn
          </span>
          <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold px-3 py-1 rounded-lg">
            ✓ Không cần ngày check-in/out
          </span>
          <span className="bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold px-3 py-1 rounded-lg flex items-center">
            <Award size={13} className="mr-1" /> Chính chủ xác minh 100%
          </span>
        </div>

        <h1 className="text-2xl md:text-3xl lg:text-4xl font-black text-gray-900 tracking-tight mb-2">
          {property.title}
        </h1>

        <div className="flex flex-wrap items-center text-sm text-gray-600 gap-4">
          <span className="flex items-center font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
            <Star className="text-amber-500 fill-amber-500 mr-1" size={15} />
            {property.rating || 4.9} ({property.reviewsCount || 24} đánh giá khách thuê)
          </span>
          <span className="flex items-center">
            <MapPin className="mr-1 text-blue-600" size={15} />
            <span className="font-medium text-gray-800">{property.address || property.location}</span>
          </span>
        </div>
      </div>

      {/* Modern Bento Photo Gallery */}
      <div className="mb-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 rounded-3xl overflow-hidden shadow-lg border border-gray-200/80 bg-gray-100 h-[380px] md:h-[480px]">
          {/* Main Hero Image */}
          <div className="md:col-span-2 h-full relative overflow-hidden group">
            <img
              src={images[activeImageIndex] || images[0]}
              alt={property.title}
              className="w-full h-full object-cover group-hover:scale-103 transition duration-500"
            />
            <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md text-white text-xs px-3 py-1.5 rounded-xl font-medium">
              Ảnh chính ({activeImageIndex + 1}/{images.length})
            </div>
          </div>

          {/* Sub Images / Thumbnails */}
          <div className="hidden md:grid md:col-span-2 grid-cols-2 gap-3 h-full">
            {images.slice(0, 4).map((imgUrl, idx) => (
              <div
                key={idx}
                onClick={() => setActiveImageIndex(idx)}
                className={`relative overflow-hidden cursor-pointer group ${
                  activeImageIndex === idx ? 'ring-4 ring-blue-500' : ''
                }`}
              >
                <img
                  src={imgUrl}
                  alt={`Góc chụp ${idx + 1}`}
                  className="w-full h-full object-cover group-hover:scale-108 transition duration-300"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content: Left details + Right Booking Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Left Column (2 Cols) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Specs Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 bg-white rounded-2xl border border-gray-100 shadow-xs">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                <Maximize2 size={20} />
              </div>
              <div>
                <span className="text-xs text-gray-400 block font-medium">Diện tích</span>
                <span className="font-bold text-gray-800 text-sm">{property.area || '65m²'}</span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                <Bed size={20} />
              </div>
              <div>
                <span className="text-xs text-gray-400 block font-medium">Phòng ngủ</span>
                <span className="font-bold text-gray-800 text-sm">{property.bedrooms || 2} PN riêng</span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                <Bath size={20} />
              </div>
              <div>
                <span className="text-xs text-gray-400 block font-medium">Phòng tắm</span>
                <span className="font-bold text-gray-800 text-sm">{property.bathrooms || 1} WC khép kín</span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                <Clock size={20} />
              </div>
              <div>
                <span className="text-xs text-gray-400 block font-medium">HĐ Tối thiểu</span>
                <span className="font-bold text-gray-800 text-sm">{property.minContract || '6 tháng'}</span>
              </div>
            </div>
          </div>

          {/* Host Contact Card */}
          <div className="bg-gradient-to-r from-blue-900 to-indigo-900 rounded-3xl p-6 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center space-x-4">
              <img
                src={property.hostAvatar || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80`}
                alt={property.hostName}
                className="w-16 h-16 rounded-2xl border-2 border-blue-400/50 object-cover shadow-md"
              />
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-lg font-bold">{property.hostName || 'Chủ nhà chính chủ'}</h3>
                  <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Đã xác minh CCCD
                  </span>
                </div>
                <p className="text-blue-200 text-xs mt-0.5">
                  Tham gia từ năm {property.hostJoinedYear || '2023'} • Tỉ lệ phản hồi: 99% (Dưới 15 phút)
                </p>
                <p className="text-xs text-blue-300 mt-1 font-mono">
                  SĐT: <span className="font-bold text-white text-sm">{property.hostPhone || '0988 123 456'}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3 w-full sm:w-auto">
              <a
                href={`tel:${(property.hostPhone || '0988123456').replace(/\D/g, '')}`}
                className="flex-1 sm:flex-none flex items-center justify-center space-x-1.5 bg-white text-blue-900 font-bold px-5 py-3 rounded-2xl hover:bg-blue-50 transition shadow-lg text-sm"
              >
                <Phone size={16} />
                <span>Gọi chủ nhà</span>
              </a>

              <button
                onClick={handleCopyPhone}
                className="flex-1 sm:flex-none flex items-center justify-center space-x-1.5 bg-blue-800/80 hover:bg-blue-800 border border-blue-400/30 text-white font-bold px-4 py-3 rounded-2xl transition text-sm"
              >
                {copiedPhone ? <CheckCheck size={16} className="text-emerald-400" /> : <Copy size={16} />}
                <span>{copiedPhone ? 'Đã chép' : 'Sao chép'}</span>
              </button>
            </div>
          </div>

          {/* Description */}
          <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-xs space-y-4">
            <h3 className="text-xl font-bold text-gray-900">Mô tả chi tiết căn hộ</h3>
            <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">
              {property.description}
            </p>
          </div>

          {/* Amenities */}
          <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-xs space-y-4">
            <h3 className="text-xl font-bold text-gray-900">Tiện nghi & Trang thiết bị có sẵn</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {(property.amenities || [
                'Wifi cáp quang tốc độ cao',
                'Điều hòa Inverter',
                'Bếp nấu & Tủ lạnh',
                'Bãi đỗ xe máy & Ô tô',
                'Bảo vệ an ninh 24/7'
              ]).map((item, idx) => (
                <div key={idx} className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-100 text-sm text-gray-700">
                  <div className="w-6 h-6 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                    <Check size={14} className="stroke-[3]" />
                  </div>
                  <span className="font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Customer Reviews Section (Axios API driven) */}
          <ReviewSection
            propertyId={property.id}
            currentUser={currentUser}
            onRequireAuth={onRequireAuth}
          />

        </div>

        {/* Right Column: Sticky Booking & Contract Calculator */}
        <div className="lg:col-span-1">
          <div className="sticky top-28 bg-white rounded-3xl border border-gray-200/90 p-6 shadow-xl shadow-slate-200/60 space-y-6">
            
            {/* Price Header */}
            <div className="border-b pb-5">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                Giá thuê dài hạn niêm yết
              </span>
              <div className="flex items-baseline space-x-1.5 mt-1">
                <span className="text-3xl font-black text-blue-600">
                  {monthlyPrice.toLocaleString('vi-VN')} ₫
                </span>
                <span className="text-sm text-gray-500 font-medium">/ tháng</span>
              </div>
              <p className="text-xs text-emerald-600 font-semibold mt-1 flex items-center">
                <ShieldCheck size={14} className="mr-1" /> Giá cố định trọn đời hợp đồng, không tăng giá
              </p>
            </div>

            {/* Contract Form */}
            <form onSubmit={handleBookingSubmit} className="space-y-4">
              
              {/* Duration Selector */}
              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1.5">
                  Thời hạn thuê hợp đồng
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[3, 6, 12, 24].map((m) => (
                    <button
                      type="button"
                      key={m}
                      onClick={() => setRentalMonths(m)}
                      className={`py-2 text-xs font-bold rounded-xl border transition ${
                        rentalMonths === m
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                          : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      {m} tháng
                    </button>
                  ))}
                </div>
              </div>

              {/* Billing Cycle Option */}
              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1.5">
                  Kỳ thanh toán cước
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setBillingCycle('monthly')}
                    className={`p-3 text-left rounded-xl border transition ${
                      billingCycle === 'monthly'
                        ? 'border-blue-600 bg-blue-50/70 text-blue-900 ring-2 ring-blue-500/20'
                        : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <span className="block text-xs font-bold">Theo từng tháng</span>
                    <span className="block text-[11px] text-gray-500 mt-0.5">Linh hoạt hàng tháng</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBillingCycle('full')}
                    className={`p-3 text-left rounded-xl border transition ${
                      billingCycle === 'full'
                        ? 'border-blue-600 bg-blue-50/70 text-blue-900 ring-2 ring-blue-500/20'
                        : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <span className="block text-xs font-bold text-emerald-700">Trọn gói (Giảm 5%)</span>
                    <span className="block text-[11px] text-gray-500 mt-0.5">Tiết kiệm chi phí</span>
                  </button>
                </div>
              </div>

              {/* Move-in Option */}
              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Thời gian dự kiến nhận nhà
                </label>
                <select
                  value={moveInOption}
                  onChange={(e) => setMoveInOption(e.target.value)}
                  className="w-full text-xs font-medium p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Dọn vào ngay trong tuần này">Dọn vào ngay trong tuần này</option>
                  <option value="Dọn vào đầu tháng sau">Dọn vào đầu tháng sau</option>
                  <option value="Thương lượng linh hoạt với chủ nhà">Thương lượng linh hoạt với chủ nhà</option>
                </select>
              </div>

              {/* Customer Name & Phone */}
              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Họ và tên người thuê *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Nguyễn Văn A"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full text-xs font-medium p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Số điện thoại người thuê *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="Ví dụ: 0912 345 678"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full text-xs font-medium p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Guests & Special Note */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                    Số người ở cùng
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full text-xs font-medium p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                    Ghi chú thêm
                  </label>
                  <input
                    type="text"
                    placeholder="Nuôi thú cưng, gửi xe..."
                    value={specialNote}
                    onChange={(e) => setSpecialNote(e.target.value)}
                    className="w-full text-xs font-medium p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Price Calculation Summary */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Tiền thuê nhà ({rentalMonths} tháng):</span>
                  <span>{(monthlyPrice * rentalMonths).toLocaleString('vi-VN')} ₫</span>
                </div>

                {billingCycle === 'full' && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Ưu đãi thanh toán trọn gói (-5%):</span>
                    <span>-{(Math.round(monthlyPrice * rentalMonths * 0.05)).toLocaleString('vi-VN')} ₫</span>
                  </div>
                )}

                <div className="flex justify-between text-gray-600">
                  <span>Tiền cọc an toàn (1 tháng):</span>
                  <span>{depositAmount.toLocaleString('vi-VN')} ₫</span>
                </div>

                <div className="border-t border-slate-200 pt-2 flex justify-between items-center text-sm font-extrabold text-gray-900">
                  <span>Thanh toán đợt 1:</span>
                  <span className="text-blue-600 text-base">
                    {totalFirstPayment.toLocaleString('vi-VN')} ₫
                  </span>
                </div>
                <p className="text-[10px] text-gray-400 italic">
                  * Tiền cọc sẽ được hoàn trả 100% khi kết thúc hợp đồng theo quy định pháp luật.
                </p>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold rounded-2xl text-sm transition shadow-lg shadow-blue-500/25 active:scale-98 flex items-center justify-center space-x-2"
              >
                <FileText size={18} />
                <span>Ký hợp đồng & Đặt thuê</span>
              </button>

            </form>

            <div className="text-center">
              <span className="text-[11px] text-gray-400">
                🔒 Thông tin được bảo mật và hỗ trợ pháp lý 100%
              </span>
            </div>

          </div>
        </div>

      </div>

      {/* Payment Modal */}
      {isPaymentOpen && (
        <PaymentModal
          isOpen={isPaymentOpen}
          onClose={() => setIsPaymentOpen(false)}
          bookingDetails={{
            propertyId: property.id,
            propertyTitle: property.title,
            propertyLocation: property.location,
            propertyImage: images[0],
            customerName: customerName.trim(),
            customerPhone: customerPhone.trim(),
            guests: guests,
            moveInOption: moveInOption,
            monthlyPrice: monthlyPrice,
            totalPrice: totalFirstPayment,
            rentalDuration: `${rentalMonths} tháng`,
            billingCycleLabel: billingCycle === 'monthly' ? 'Thanh toán theo tháng' : 'Trọn gói (Giảm 5%)'
          }}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
};

export default PropertyDetail;
