import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  MapPin, ArrowRight, ShieldCheck, 
  CreditCard, User, Clock, FileCheck, Home, Phone, 
  FileText, Trash2 
} from 'lucide-react';
import ContractModal from './components/ContractModal';
import { useToast } from '../../context/ToastContext';

const MyBookings = ({ bookings = [], onCancelBooking }) => {
  const [selectedContract, setSelectedContract] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all'); // 'all' | 'active'
  const { addToast } = useToast();

  const handleCancelClick = (bookingId, title) => {
    if (window.confirm(`Bạn có chắc chắn muốn thanh lý / chấm dứt hợp đồng thuê cho "${title}" không?`)) {
      if (onCancelBooking) {
        onCancelBooking(bookingId);
      }
      addToast('Đã thanh lý hợp đồng thuê nhà thành công!', 'info');
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (filterStatus === 'active') return b.status !== 'cancelled';
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center">
              <FileCheck size={13} className="mr-1" /> Quản lý hợp đồng
            </span>
            <span className="text-xs text-gray-500 font-medium">
              (Dữ liệu xử lý qua Axios API Service)
            </span>
          </div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">
            Nhà đã thuê & Hợp đồng dài hạn
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Theo dõi tình trạng hợp đồng, kỳ thanh toán và giấy chứng nhận thuê nhà điện tử của bạn
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center space-x-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold px-4 py-2.5 rounded-xl transition border border-blue-200 shrink-0"
        >
          <span>Tìm thuê thêm căn khác</span>
          <ArrowRight size={15} />
        </Link>
      </div>

      {/* Filter Tabs */}
      {bookings.length > 0 && (
        <div className="flex items-center space-x-2 mb-6">
          <button
            onClick={() => setFilterStatus('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              filterStatus === 'all'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Tất cả hợp đồng ({bookings.length})
          </button>
          <button
            onClick={() => setFilterStatus('active')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              filterStatus === 'active'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Đang có hiệu lực ({bookings.length})
          </button>
        </div>
      )}

      {/* Main Content */}
      {filteredBookings.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-gray-200/80 shadow-sm max-w-lg mx-auto">
          <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-5 shadow-inner">
            <Home size={36} />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            Bạn chưa có hợp đồng thuê nhà nào
          </h3>
          <p className="text-gray-500 mb-6 text-sm leading-relaxed">
            Khám phá các căn hộ và nhà nguyên căn cho thuê dài hạn với hợp đồng linh hoạt, liên hệ chính chủ, không cần chọn ngày đặt/trả phòng.
          </p>
          <Link
            to="/"
            className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold px-6 py-3.5 rounded-2xl transition shadow-lg shadow-blue-500/25 active:scale-95 text-sm"
          >
            <span>Khám phá danh sách nhà ngay</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredBookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-white border border-gray-200/90 rounded-3xl overflow-hidden shadow-xs hover:shadow-lg transition flex flex-col justify-between"
            >
              <div>
                {/* Image and Header Badges */}
                <div className="relative h-52 bg-gray-100">
                  <img
                    src={booking.propertyImage}
                    alt={booking.propertyTitle}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=600&q=80';
                    }}
                  />
                  
                  <div className="absolute top-3 left-3 bg-emerald-600 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center shadow-md">
                    <ShieldCheck size={14} className="mr-1" />
                    Hợp đồng có hiệu lực
                  </div>

                  <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-mono font-bold">
                    #{booking.contractNumber || `HD-${booking.id.toString().slice(-6)}`}
                  </div>
                </div>

                {/* Body Details */}
                <div className="p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-1 hover:text-blue-600 transition">
                    <Link to={`/property/${booking.propertyId}`}>
                      {booking.propertyTitle}
                    </Link>
                  </h3>

                  <p className="text-gray-500 text-xs flex items-center mb-4">
                    <MapPin size={14} className="mr-1 text-gray-400 shrink-0" />
                    <span>{booking.propertyLocation}</span>
                  </p>

                  {/* Contract Specs Box */}
                  <div className="bg-slate-50 rounded-2xl p-4 space-y-2.5 text-xs text-gray-700 border border-slate-100 mb-4">
                    
                    {/* Trạng thái thanh toán thành công */}
                    <div className="flex justify-between items-center pb-2 border-b border-gray-200">
                      <span className="text-gray-500 flex items-center">
                        <ShieldCheck size={14} className="mr-1.5 text-emerald-600" /> Thanh toán:
                      </span>
                      <span className="inline-flex items-center text-emerald-700 bg-emerald-50 border border-emerald-200 font-bold px-2 py-0.5 rounded-md text-[11px]">
                        ✓ {booking.paymentStatus || 'Đã thanh toán 100%'}
                      </span>
                    </div>

                    {/* Customer */}
                    <div className="flex justify-between items-center pb-2 border-b border-gray-200">
                      <span className="text-gray-500 flex items-center">
                        <User size={14} className="mr-1.5 text-blue-600" /> Người đứng tên hợp đồng:
                      </span>
                      <span className="font-bold text-gray-900 text-right">
                        {booking.customerName}
                        {booking.customerPhone && (
                          <span className="block text-[11px] text-gray-500 font-normal">
                            SĐT: {booking.customerPhone}
                          </span>
                        )}
                      </span>
                    </div>

                    {/* Duration */}
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500 flex items-center">
                        <Clock size={14} className="mr-1.5 text-blue-600" /> Thời hạn thuê:
                      </span>
                      <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                        {booking.rentalDuration || `${booking.rentalMonths || 6} tháng`}
                      </span>
                    </div>

                    {/* Payment cycle */}
                    {booking.billingCycleLabel && (
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500 flex items-center">
                          <FileCheck size={14} className="mr-1.5 text-blue-600" /> Kỳ cước thanh toán:
                        </span>
                        <span className="font-semibold text-gray-800">
                          {booking.billingCycleLabel}
                        </span>
                      </div>
                    )}

                    {/* Move-in Option */}
                    {booking.moveInOption && (
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500 flex items-center">
                          <Home size={14} className="mr-1.5 text-blue-600" /> Nhận bàn giao:
                        </span>
                        <span className="font-semibold text-gray-800">
                          {booking.moveInOption}
                        </span>
                      </div>
                    )}

                    {/* Host Contact Box */}
                    {booking.hostPhone && (
                      <div className="flex justify-between items-center bg-blue-50/80 p-2.5 rounded-xl border border-blue-200">
                        <span className="text-gray-700 flex items-center font-semibold text-[11px]">
                          <Phone size={13} className="mr-1.5 text-blue-600" />
                          Chủ nhà ({booking.hostName || 'Chính chủ'}):
                        </span>
                        <a
                          href={`tel:${booking.hostPhone.replace(/\D/g, '')}`}
                          className="font-bold text-blue-700 hover:text-blue-900 font-mono text-xs underline"
                        >
                          {booking.hostPhone} (Gọi ngay)
                        </a>
                      </div>
                    )}

                    {/* Payment status */}
                    <div className="flex justify-between items-center pt-1">
                      <span className="text-gray-500 flex items-center">
                        <CreditCard size={14} className="mr-1.5 text-blue-600" /> Thanh toán đợt 1:
                      </span>
                      <span className="font-black text-blue-600 text-sm">
                        {(booking.totalPrice || booking.monthlyPrice || 0).toLocaleString('vi-VN')} ₫
                      </span>
                    </div>

                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-3">
                <button
                  onClick={() => setSelectedContract(booking)}
                  className="flex-1 flex items-center justify-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2.5 px-3 rounded-xl transition shadow-xs"
                >
                  <FileText size={15} />
                  <span>Xem & In Hợp Đồng</span>
                </button>

                <button
                  onClick={() => handleCancelClick(booking.id, booking.propertyTitle)}
                  title="Thanh lý / Hủy hợp đồng thuê"
                  className="flex items-center space-x-1 text-gray-500 hover:text-rose-600 hover:bg-rose-50 text-xs font-bold py-2.5 px-3 rounded-xl border border-gray-200 hover:border-rose-200 transition"
                >
                  <Trash2 size={14} />
                  <span>Thanh lý</span>
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Contract Modal */}
      {selectedContract && (
        <ContractModal
          isOpen={!!selectedContract}
          contract={selectedContract}
          onClose={() => setSelectedContract(null)}
        />
      )}
    </div>
  );
};

export default MyBookings;
