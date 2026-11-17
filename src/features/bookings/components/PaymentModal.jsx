import React, { useState } from 'react';
import { X, CreditCard, QrCode, ShieldCheck, CheckCircle2, Loader2, Lock } from 'lucide-react';

const PaymentModal = ({ isOpen, onClose, bookingDetails, onPaymentSuccess }) => {
  const [paymentMethod, setPaymentMethod] = useState('qr'); // 'qr' or 'card'
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Card form state
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  if (!isOpen || !bookingDetails) return null;

  const handlePay = (e) => {
    e.preventDefault();
    setIsProcessing(true);

    // Simulate online payment processing (1.5 seconds)
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);

      setTimeout(() => {
        const paymentResult = {
          paymentMethod: paymentMethod === 'qr' ? 'VietQR VietinBank (NGUYEN THI THUY LINH)' : 'Thẻ quốc tế (Visa/Mastercard)',
          paymentStatus: 'Đã thanh toán 100%',
          transactionId: 'TXN' + Math.floor(10000000 + Math.random() * 90000000),
          paidAt: new Date().toLocaleTimeString('vi-VN') + ' ' + new Date().toLocaleDateString('vi-VN'),
        };
        onPaymentSuccess(paymentResult);
        setIsSuccess(false);
        onClose();
      }, 1200);
    }, 1500);
  };

  // Format Card Number (adds space every 4 digits)
  const handleCardNumberChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 16);
    const formatted = value.match(/.{1,4}/g)?.join(' ') || value;
    setCardNumber(formatted);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Modal Header */}
        <div className="flex justify-between items-center p-4 border-b bg-gray-50">
          <div className="flex items-center space-x-2">
            <Lock className="text-blue-600" size={20} />
            <h2 className="font-bold text-lg text-gray-800">Cổng thanh toán trực tuyến an toàn</h2>
          </div>
          <button 
            onClick={onClose} 
            disabled={isProcessing}
            className="p-1.5 hover:bg-gray-200 rounded-full transition disabled:opacity-50"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Modal Body */}
        {isSuccess ? (
          <div className="p-12 text-center space-y-4">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto animate-bounce">
              <CheckCircle2 size={40} />
            </div>
            <h3 className="text-2xl font-bold text-gray-800">Thanh toán thành công!</h3>
            <p className="text-gray-500">
              Hợp đồng thuê nhà dài hạn của bạn đã được xác nhận. Đang chuyển đến trang Quản lý thuê nhà...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-5">
            
            {/* Left: Booking Summary (2 Cols) */}
            <div className="md:col-span-2 bg-gray-50 p-6 border-r border-gray-100 flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-gray-700 text-sm uppercase tracking-wider mb-4">
                  Hợp đồng thuê dài hạn
                </h3>
                
                <div className="rounded-xl overflow-hidden mb-3 h-28 bg-gray-200">
                  <img 
                    src={bookingDetails.propertyImage} 
                    alt={bookingDetails.propertyTitle} 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=600&q=80';
                    }}
                  />
                </div>

                <h4 className="font-bold text-gray-900 text-sm leading-snug mb-1">
                  {bookingDetails.propertyTitle}
                </h4>
                <p className="text-xs text-gray-500 mb-4">{bookingDetails.propertyLocation}</p>

                <div className="space-y-2 text-xs text-gray-600 border-t pt-3">
                  {bookingDetails.customerName && (
                    <div className="flex justify-between">
                      <span>Người thuê:</span>
                      <span className="font-bold text-gray-900">{bookingDetails.customerName}</span>
                    </div>
                  )}
                  {bookingDetails.customerPhone && (
                    <div className="flex justify-between">
                      <span>SĐT liên hệ:</span>
                      <span className="font-semibold text-gray-800">{bookingDetails.customerPhone}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Thời hạn hợp đồng:</span>
                    <span className="font-bold text-blue-600">{bookingDetails.rentalDuration || `${bookingDetails.rentalMonths || 1} tháng`}</span>
                  </div>
                  {bookingDetails.billingCycleLabel && (
                    <div className="flex justify-between">
                      <span>Kỳ thanh toán:</span>
                      <span className="font-medium text-gray-800">{bookingDetails.billingCycleLabel}</span>
                    </div>
                  )}
                  {bookingDetails.moveInOption && (
                    <div className="flex justify-between">
                      <span>Dự kiến dọn vào:</span>
                      <span className="font-medium text-gray-800">{bookingDetails.moveInOption}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Số người ở:</span>
                    <span className="font-semibold text-gray-800">{bookingDetails.guests} người</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Phí dịch vụ môi giới:</span>
                    <span className="font-semibold text-green-600">Miễn phí (0 ₫)</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4 mt-6">
                <span className="text-xs text-gray-500 block">Thanh toán đợt đầu:</span>
                <span className="text-xl font-extrabold text-blue-600">
                  {bookingDetails.totalPrice.toLocaleString('vi-VN')} ₫
                </span>
              </div>
            </div>

            {/* Right: Payment Method & Action (3 Cols) */}
            <div className="md:col-span-3 p-6 flex flex-col justify-between">
              <div>
                {/* Method Tabs */}
                <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-xl mb-6">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('qr')}
                    className={`flex items-center justify-center py-2.5 px-3 rounded-lg text-xs font-bold transition space-x-1.5 ${
                      paymentMethod === 'qr'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-500 hover:text-gray-800'
                    }`}
                  >
                    <QrCode size={16} />
                    <span>Quét mã QR Pay</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`flex items-center justify-center py-2.5 px-3 rounded-lg text-xs font-bold transition space-x-1.5 ${
                      paymentMethod === 'card'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-500 hover:text-gray-800'
                    }`}
                  >
                    <CreditCard size={16} />
                    <span>Thẻ Visa / Master</span>
                  </button>
                </div>

                {/* Form Tab 1: QR Payment */}
                {paymentMethod === 'qr' ? (
                  <div className="text-center space-y-3">
                    <div className="bg-white p-2 border-2 border-dashed border-rose-200 rounded-2xl inline-block shadow-md max-w-[240px] mx-auto overflow-hidden">
                      <img 
                        src="/vietqr.png" 
                        alt="QR MB - NGUYEN THI THUY LINH" 
                        className="w-full h-auto rounded-xl object-contain mx-auto shadow-xs"
                      />
                    </div>
                    
                    <div className="bg-rose-50/70 p-3 rounded-xl text-left text-xs space-y-2 border border-rose-200">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500">Chủ tài khoản:</span>
                        <span className="font-bold text-rose-950 text-sm">NGUYEN THI THUY LINH</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500">Số tài khoản:</span>
                        <div className="flex items-center space-x-1.5">
                          <span className="font-bold text-rose-700 font-mono text-sm">03068733156789</span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText('03068733156789');
                              alert('Đã sao chép số tài khoản: 03068733156789');
                            }}
                            className="text-[10px] bg-rose-200/80 hover:bg-rose-300 text-rose-900 font-semibold px-1.5 py-0.5 rounded transition"
                          >
                            Sao chép
                          </button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500">Ngân hàng:</span>
                        <span className="font-bold text-gray-800 text-right">
                          MB (Ngân hàng Quân đội)
                        </span>
                      </div>
                      <div className="flex justify-between items-center border-t border-rose-100 pt-1.5">
                        <span className="text-gray-500">Nội dung CK:</span>
                        <span className="font-semibold text-gray-700 font-mono">
                          THUENHA {bookingDetails.propertyId}
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-gray-400">
                      Mở ứng dụng Ngân hàng (VietinBank, Vietcombank, MB, BIDV, Techcombank...) hoặc MoMo quét mã để thanh toán tức thì
                    </p>
                  </div>
                ) : (
                  /* Form Tab 2: Credit Card */
                  <form onSubmit={handlePay} id="card-form" className="space-y-3 text-left">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Số thẻ tín dụng / ghi nợ
                      </label>
                      <div className="relative">
                        <CreditCard size={18} className="absolute left-3 top-3 text-gray-400" />
                        <input
                          type="text"
                          required
                          placeholder="4111 2222 3333 4444"
                          maxLength={19}
                          value={cardNumber}
                          onChange={handleCardNumberChange}
                          className="w-full pl-10 p-2.5 border rounded-lg text-sm font-mono outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Tên chủ thẻ (Không dấu)
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="NGUYEN VAN A"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value.toUpperCase())}
                        className="w-full p-2.5 border rounded-lg text-sm outline-none uppercase focus:ring-2 focus:ring-blue-600"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Hạn thẻ (MM/YY)
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="12/28"
                          maxLength={5}
                          value={expiry}
                          onChange={(e) => setExpiry(e.target.value)}
                          className="w-full p-2.5 border rounded-lg text-sm font-mono outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Mã CVV
                        </label>
                        <input
                          type="password"
                          required
                          placeholder="123"
                          maxLength={3}
                          value={cvv}
                          onChange={(e) => setCvv(e.target.value)}
                          className="w-full p-2.5 border rounded-lg text-sm font-mono outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </div>
                    </div>
                  </form>
                )}
              </div>

              {/* Submit Button */}
              <div className="mt-6 pt-4 border-t">
                <button
                  type="button"
                  onClick={handlePay}
                  disabled={isProcessing}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition shadow-md flex items-center justify-center space-x-2 disabled:bg-blue-400"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      <span>Đang xử lý giao dịch...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={18} />
                      <span>
                        Xác nhận thanh toán {bookingDetails.totalPrice.toLocaleString('vi-VN')} ₫
                      </span>
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center space-x-1.5 mt-2 text-[11px] text-gray-400">
                  <Lock size={12} />
                  <span>Bảo mật chuẩn quốc tế SSL 256-bit</span>
                </div>
              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
};

export default PaymentModal;
