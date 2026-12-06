import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Star, MapPin, Maximize2, Clock, Phone, Heart, 
  Bed, ShieldCheck, ArrowRight, Check, Trash2 
} from 'lucide-react';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=600&q=80';

const CATEGORY_NAMES = {
  apartment: 'Căn hộ chung cư',
  studio: 'Studio tiện nghi',
  house: 'Nhà nguyên căn',
  villa: 'Biệt thự / Villa'
};

const PropertyCard = ({ 
  property, 
  isFavorite = false, 
  onToggleFavorite, 
  onDelete, 
  currentUser 
}) => {
  const [copiedPhone, setCopiedPhone] = useState(false);

  const handleCopyPhone = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (property.hostPhone) {
      navigator.clipboard.writeText(property.hostPhone);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    }
  };

  const handleFavoriteClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onToggleFavorite) {
      onToggleFavorite(property.id);
    }
  };

  // CHỈ CHỦ NHÀ ĐĂNG BÀI MỚI CÓ QUYỀN XÓA BÀI ĐĂNG (NGƯỜI THUÊ KHÔNG ĐƯỢC XÓA)
  const isOwner = currentUser && currentUser.role === 'host' && (
    (property.creatorId && String(property.creatorId) === String(currentUser.id)) ||
    (property.creatorEmail && currentUser.email && property.creatorEmail.toLowerCase() === currentUser.email.toLowerCase())
  );

  const handleDeleteClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onDelete) {
      onDelete(property.id);
    }
  };

  return (
    <div className="group bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full relative">
      
      {/* Image Container */}
      <div className="relative h-56 w-full overflow-hidden bg-gray-100">
        <Link to={`/property/${property.id}`} className="block h-full w-full">
          <img
            src={property.img || property.images?.[0] || FALLBACK_IMAGE}
            alt={property.title}
            className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = FALLBACK_IMAGE;
            }}
          />
        </Link>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 pointer-events-none">
          <span className="bg-blue-600/90 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-lg shadow-sm">
            {CATEGORY_NAMES[property.category] || 'Căn hộ cho thuê'}
          </span>
          {property.isFeatured && (
            <span className="bg-amber-500/95 backdrop-blur-md text-white text-[11px] font-bold px-2 py-1 rounded-lg shadow-sm flex items-center">
              <ShieldCheck size={12} className="mr-1" /> Nổi bật
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleFavoriteClick}
          aria-label="Yêu thích"
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-gray-700 hover:text-rose-600 hover:bg-white transition-all shadow-md active:scale-90"
        >
          <Heart
            size={18}
            className={`transition-colors ${
              isFavorite ? 'fill-rose-500 text-rose-500 scale-110' : 'text-gray-600'
            }`}
          />
        </button>

        {/* CHỈ NGƯỜI ĐĂNG BÀI MỚI ĐƯỢC XÓA & HIỂN THỊ BADGE BÀI ĐĂNG CỦA BẠN */}
        {isOwner && (
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
            <span className="bg-emerald-600/95 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-sm flex items-center pointer-events-auto">
              <ShieldCheck size={12} className="mr-1" /> Bài đăng của bạn
            </span>
            {onDelete && (
              <button
                onClick={handleDeleteClick}
                title="Xóa bài đăng của bạn"
                className="w-8 h-8 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center transition shadow-md pointer-events-auto active:scale-90"
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Rating and Reviews */}
          <div className="flex items-center justify-between mb-1.5">
            <span className="flex items-center text-xs font-bold text-gray-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60">
              <Star size={13} className="text-amber-500 fill-amber-500 mr-1" />
              {property.rating || 5.0} ({property.reviewsCount || 12} đánh giá)
            </span>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
              Chính chủ xác thực
            </span>
          </div>

          {/* Title */}
          <h4 className="font-bold text-gray-900 text-base leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors mb-2">
            <Link to={`/property/${property.id}`} title={property.title}>
              {property.title}
            </Link>
          </h4>

          {/* Location */}
          <p className="text-gray-500 text-xs flex items-center mb-3">
            <MapPin size={13} className="mr-1 text-gray-400 shrink-0" />
            <span className="truncate">{property.location}</span>
          </p>

          {/* Specifications Pills */}
          <div className="grid grid-cols-3 gap-2 bg-slate-50 p-2.5 rounded-xl text-xs text-gray-600 mb-3 border border-slate-100">
            <div className="flex items-center space-x-1">
              <Maximize2 size={13} className="text-blue-600 shrink-0" />
              <span className="font-medium truncate">{property.area || '60m²'}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Bed size={13} className="text-blue-600 shrink-0" />
              <span className="font-medium truncate">{property.bedrooms || 1} PN</span>
            </div>
            <div className="flex items-center space-x-1">
              <Clock size={13} className="text-blue-600 shrink-0" />
              <span className="font-medium truncate">T/T {property.minContract || '6th'}</span>
            </div>
          </div>

          {/* Host Info Box */}
          {property.hostPhone && (
            <div className="flex items-center justify-between bg-blue-50/70 border border-blue-100/80 rounded-xl p-2.5 mb-3 text-xs">
              <div className="flex items-center space-x-2 truncate">
                <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-[10px]">
                  {property.hostName?.[0] || 'C'}
                </div>
                <div className="truncate">
                  <span className="text-gray-500 text-[10px] block">Chủ nhà:</span>
                  <span className="font-bold text-gray-800 truncate block">
                    {property.hostName || 'Chính chủ'}
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-1 shrink-0">
                <button
                  onClick={handleCopyPhone}
                  className="p-1.5 bg-white hover:bg-blue-100 rounded-lg text-blue-700 transition font-medium text-[11px] flex items-center border border-blue-200"
                  title="Sao chép số điện thoại"
                >
                  {copiedPhone ? (
                    <>
                      <Check size={12} className="text-emerald-600 mr-1" />
                      <span className="text-emerald-700 font-bold">Đã chép</span>
                    </>
                  ) : (
                    <>
                      <Phone size={12} className="mr-1 text-blue-600" />
                      <span>{property.hostPhone}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Price & Action */}
        <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-gray-400 block font-medium">Giá thuê dài hạn</span>
            <div className="flex items-baseline space-x-1">
              <span className="text-lg font-black text-blue-600">
                {property.price?.toLocaleString('vi-VN')} ₫
              </span>
              <span className="text-xs text-gray-500 font-normal">/ tháng</span>
            </div>
          </div>

          <Link
            to={`/property/${property.id}`}
            className="flex items-center space-x-1 bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl transition-colors shadow-xs"
          >
            <span>Chi tiết</span>
            <ArrowRight size={14} />
          </Link>
        </div>

      </div>
    </div>
  );
};

export default PropertyCard;
