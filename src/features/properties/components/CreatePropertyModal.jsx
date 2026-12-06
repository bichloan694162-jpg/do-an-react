import React, { useState, useEffect } from 'react';
import { 
  X, Check, Building, QrCode, CreditCard, ShieldCheck, 
  Loader2, Lock, ArrowLeft, LogIn, Sparkles 
} from 'lucide-react';
import { propertyService } from '../../../services/apiServices';
import { useToast } from '../../../context/ToastContext';
import QrPaymentSection from '../../bookings/components/QrPaymentSection';
import {
  BANK_ACCOUNT_INFO,
  formatCardNumber,
  formatCardExpiry,
  validateQrPayment,
  validateCardPayment
} from '../../../utils/paymentValidation';

const AMENITY_OPTIONS = [
  'Wifi cáp quang tốc độ cao',
  'Điều hòa Inverter tiết kiệm điện',
  'Bếp nấu riêng & Tủ lạnh',
  'Máy giặt riêng biệt',
  'Bãi đỗ ô tô & hầm xe máy',
  'Thang máy thẻ từ phân tầng',
  'Hồ bơi vô cực & Phòng Gym',
  'Bảo vệ an ninh 24/7'
];

const PRESET_IMAGES = [
  { label: 'Căn hộ view biển', url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80' },
  { label: 'Studio hiện đại', url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80' },
  { label: 'Nhà phố sân vườn', url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80' },
  { label: 'Villa cao cấp', url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80' }
];

const LISTING_FEE = 20000; // 20.000 VNĐ phí niêm yết bài đăng

const CreatePropertyModal = ({ isOpen, onClose, onAddProperty, currentUser, onOpenAuth }) => {
  // Step state: 'form' | 'payment'
  const [step, setStep] = useState('form');

  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('apartment');
  const [location, setLocation] = useState('');
  const [address, setAddress] = useState('');
  const [price, setPrice] = useState('');
  const [deposit, setDeposit] = useState('');
  const [area, setArea] = useState('65m²');
  const [bedrooms, setBedrooms] = useState(2);
  const [bathrooms, setBathrooms] = useState(1);
  const [minContract, setMinContract] = useState('6 tháng');
  const [hostName, setHostName] = useState(currentUser?.name || '');
  const [hostPhone, setHostPhone] = useState(currentUser?.phone || '');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');
  const [selectedAmenities, setSelectedAmenities] = useState([
    'Wifi cáp quang tốc độ cao',
    'Điều hòa Inverter tiết kiệm điện',
    'Bếp nấu riêng & Tủ lạnh',
    'Bảo vệ an ninh 24/7'
  ]);

  // Payment states
  const [paymentMethod, setPaymentMethod] = useState('qr'); // 'qr' | 'card'
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [transferRef, setTransferRef] = useState('');
  const [hasConfirmedTransfer, setHasConfirmedTransfer] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  const { addToast } = useToast();

  useEffect(() => {
    if (currentUser?.name && !hostName) {
      setHostName(currentUser.name);
    }
    if (currentUser?.phone && !hostPhone) {
      setHostPhone(currentUser.phone);
    }
  }, [currentUser, hostName, hostPhone]);

  // Reset when modal closes
  const handleModalClose = () => {
    if (isProcessing) return;
    setStep('form');
    setIsProcessing(false);
    setIsSuccess(false);
    setPaymentError('');
    setTransferRef('');
    setHasConfirmedTransfer(false);
    onClose();
  };

  if (!isOpen) return null;

  // 1. NẾU CHƯA ĐĂNG NHẬP: BẮT BUỘC ĐĂNG NHẬP MỚI ĐƯỢC ĐĂNG TIN
  if (!currentUser) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden text-center p-8 space-y-5">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-3xl flex items-center justify-center mx-auto shadow-md shadow-blue-500/10">
            <LogIn size={32} />
          </div>
          <div>
            <h3 className="text-xl font-black text-gray-900 mb-2">Đăng nhập để đăng tin</h3>
            <p className="text-sm text-gray-500 leading-relaxed">
              Bạn cần đăng nhập tài khoản <strong>Chủ nhà (Host)</strong> trước khi thực hiện đăng tin bài cho thuê nhà. 
              Điều này giúp đảm bảo 100% tin đăng là chính chủ và có thể quản lý, xóa bài đăng về sau.
            </p>
          </div>
          <div className="space-y-2 pt-2">
            <button
              onClick={() => {
                onClose();
                if (onOpenAuth) onOpenAuth();
              }}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-2xl text-sm transition shadow-md shadow-blue-500/20 active:scale-98 flex items-center justify-center space-x-2"
            >
              <LogIn size={18} />
              <span>Đăng nhập / Đăng ký ngay</span>
            </button>
            <button
              onClick={onClose}
              className="w-full py-2.5 text-gray-500 hover:text-gray-800 text-xs font-semibold rounded-xl hover:bg-gray-100 transition"
            >
              Để sau
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. NẾU LÀ NGƯỜI THUÊ: KHÔNG ĐƯỢC ĐĂNG TIN
  if (currentUser.role !== 'host') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden text-center p-8 space-y-5">
          <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-3xl flex items-center justify-center mx-auto shadow-md shadow-rose-500/10">
            <Lock size={32} />
          </div>
          <div>
            <h3 className="text-xl font-black text-gray-900 mb-2">Không có quyền đăng tin</h3>
            <p className="text-sm text-gray-500 leading-relaxed">
              Tài khoản <strong>Người thuê ({currentUser.name})</strong> không được phép đăng tin cho thuê nhà. 
              Chỉ tài khoản có vai trò <strong>Chủ nhà (Host)</strong> mới có quyền đăng tin và quản lý bài đăng.
            </p>
          </div>
          <div className="pt-2">
            <button
              onClick={onClose}
              className="w-full py-3 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-2xl text-sm transition"
            >
              Đã hiểu & Đóng
            </button>
          </div>
        </div>
      </div>
    );
  }

  const toggleAmenity = (item) => {
    if (selectedAmenities.includes(item)) {
      setSelectedAmenities(selectedAmenities.filter((a) => a !== item));
    } else {
      setSelectedAmenities([...selectedAmenities, item]);
    }
  };

  // Bước 1 -> Bước 2: Kiểm tra dữ liệu hợp lệ và chuyển sang bước thanh toán
  const handleProceedToPayment = (e) => {
    e.preventDefault();
    if (!title.trim() || !price || !location.trim()) {
      addToast('Vui lòng điền đầy đủ các thông tin bắt buộc (Tên nhà, Giá thuê, Khu vực)!', 'warning');
      return;
    }

    if (!hostPhone.trim()) {
      addToast('Vui lòng nhập số điện thoại chủ nhà để khách có thể liên hệ!', 'warning');
      return;
    }

    setStep('payment');
  };

  // Bước 2: Xác nhận thanh toán phí đăng tin -> Thành công mới tạo bài đăng
  const handleConfirmPayment = async () => {
    setPaymentError('');
    let verifiedTxnId = '';

    if (paymentMethod === 'qr') {
      const qrCheck = validateQrPayment({ transferRef, hasConfirmedTransfer });
      if (!qrCheck.valid) {
        setPaymentError(qrCheck.message);
        addToast(qrCheck.message, 'warning');
        return;
      }
      verifiedTxnId = qrCheck.cleanedRef;
    } else {
      const cardCheck = validateCardPayment({ cardNumber, cardName, expiry, cvv });
      if (!cardCheck.valid) {
        setPaymentError(cardCheck.message);
        addToast(cardCheck.message, 'warning');
        return;
      }
      verifiedTxnId = 'TXN-POST-' + Math.floor(10000000 + Math.random() * 90000000);
    }

    setIsProcessing(true);

    let imagesList = [];
    if (imageUrl.trim()) {
      imagesList = imageUrl
        .split(',')
        .map((url) => url.trim())
        .filter((url) => url.length > 0);
    }
    if (imagesList.length === 0) {
      imagesList = [PRESET_IMAGES[0].url];
    }

    // Mô phỏng đối soát giao dịch qua ngân hàng (1.5s)
    setTimeout(async () => {
      try {
        const paidTimeString = new Date().toLocaleTimeString('vi-VN') + ' ' + new Date().toLocaleDateString('vi-VN');

        const newPropertyPayload = {
          title: title.trim(),
          category,
          location: location.trim(),
          address: address.trim() || location.trim(),
          price: Number(price),
          deposit: Number(deposit || price),
          area: area || '65m²',
          bedrooms: Number(bedrooms),
          bathrooms: Number(bathrooms),
          minContract: minContract || '6 tháng',
          hostName: hostName.trim() || currentUser?.name || 'Chủ nhà chính chủ',
          hostPhone: hostPhone.trim() || currentUser?.phone || '',
          hostAvatar: currentUser?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser?.name || 'host'}`,
          img: imagesList[0],
          images: imagesList,
          description: description.trim() || `Cho thuê ${title} dài hạn với đầy đủ tiện nghi, giá cả hợp lý, hợp đồng minh bạch và ổn định.`,
          amenities: selectedAmenities,
          // ĐẶC BIỆT: Ghi nhận thông tin người đăng bài để CHỈ NGƯỜI NÀY MỚI CÓ QUYỀN XÓA
          creatorId: currentUser?.id,
          creatorEmail: currentUser?.email,
          creatorName: currentUser?.name,
          creatorRole: currentUser?.role,
          // Ghi nhận thanh toán xong mới đăng bài thành công
          isPaid: true,
          listingFee: LISTING_FEE,
          paymentMethod:
            paymentMethod === 'qr'
              ? `VietQR ${BANK_ACCOUNT_INFO.bankName} (${BANK_ACCOUNT_INFO.accountName})`
              : 'Thẻ quốc tế (Visa/Mastercard)',
          transactionId: verifiedTxnId,
          paidAt: paidTimeString
        };

        // Gọi Axios API tạo mới
        const res = await propertyService.create(newPropertyPayload);
        setIsProcessing(false);
        setIsSuccess(true);

        setTimeout(() => {
          addToast('Thanh toán thành công! Bài đăng đã được niêm yết lên hệ thống.', 'success');
          if (onAddProperty) {
            onAddProperty(res.data);
          }
          handleModalClose();
        }, 1200);

      } catch (err) {
        setIsProcessing(false);
        addToast(err?.message || 'Có lỗi xảy ra khi tạo tin đăng!', 'error');
      }
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200 my-8">
        
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b bg-gray-50/80">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                {step === 'form' ? 'Bước 1/2: Thông tin căn hộ' : 'Bước 2/2: Thanh toán phí đăng bài'}
              </span>
              <span className="text-xs text-emerald-600 font-semibold flex items-center">
                <Sparkles size={12} className="mr-1" /> Người đăng: {currentUser.name}
              </span>
            </div>
            <h3 className="font-extrabold text-gray-900 text-lg flex items-center space-x-2 mt-1">
              <Building size={20} className="text-blue-600" />
              <span>{step === 'form' ? 'Đăng tin cho thuê nhà dài hạn' : 'Thanh toán phí niêm yết bài đăng'}</span>
            </h3>
          </div>
          <button 
            onClick={handleModalClose} 
            disabled={isProcessing}
            className="p-2 hover:bg-gray-200 rounded-full transition text-gray-400 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* STEP 1: FORM NHẬP THÔNG TIN */}
        {step === 'form' && (
          <form onSubmit={handleProceedToPayment} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
            
            {/* Tên nhà */}
            <div>
              <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                Tên căn hộ / Nhà cho thuê *
              </label>
              <input
                type="text"
                required
                placeholder="Ví dụ: Căn hộ Vinhomes Smart City 2PN view hồ thoáng mát"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-xs font-medium p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Loại hình & Khu vực */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Loại hình bất động sản
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full text-xs font-medium p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="apartment">Căn hộ chung cư</option>
                  <option value="studio">Studio tiện nghi</option>
                  <option value="house">Nhà nguyên căn</option>
                  <option value="villa">Biệt thự / Villa</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Khu vực (Thành phố, Quận) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Cầu Giấy, Hà Nội"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full text-xs font-medium p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Địa chỉ chi tiết */}
            <div>
              <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                Địa chỉ số nhà, tên đường cụ thể
              </label>
              <input
                type="text"
                placeholder="Ví dụ: Số 25 ngõ 106 Hoàng Quốc Việt, Cầu Giấy"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full text-xs font-medium p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Giá thuê & Tiền cọc */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Giá thuê / tháng (VNĐ) *
                </label>
                <input
                  type="number"
                  required
                  min={1000000}
                  placeholder="Ví dụ: 8500000"
                  value={price}
                  onChange={(e) => {
                    setPrice(e.target.value);
                    if (!deposit) setDeposit(e.target.value);
                  }}
                  className="w-full text-xs font-bold p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Tiền cọc bảo đảm (VNĐ)
                </label>
                <input
                  type="number"
                  placeholder="Thường bằng 1 tháng tiền nhà"
                  value={deposit}
                  onChange={(e) => setDeposit(e.target.value)}
                  className="w-full text-xs font-bold p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Diện tích, PN, WC, HĐ tối thiểu */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Diện tích
                </label>
                <input
                  type="text"
                  placeholder="65m²"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full text-xs p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Phòng ngủ
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  className="w-full text-xs p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Phòng tắm
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={bathrooms}
                  onChange={(e) => setBathrooms(e.target.value)}
                  className="w-full text-xs p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  HĐ Tối thiểu
                </label>
                <select
                  value={minContract}
                  onChange={(e) => setMinContract(e.target.value)}
                  className="w-full text-xs p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="3 tháng">3 tháng</option>
                  <option value="6 tháng">6 tháng</option>
                  <option value="12 tháng">12 tháng</option>
                  <option value="24 tháng">24 tháng</option>
                </select>
              </div>
            </div>

            {/* Chủ nhà & Số điện thoại */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Tên chủ nhà liên hệ *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Nguyễn Văn An"
                  value={hostName}
                  onChange={(e) => setHostName(e.target.value)}
                  className="w-full text-xs font-medium p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Số điện thoại chủ nhà *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="Ví dụ: 0988 123 456"
                  value={hostPhone}
                  onChange={(e) => setHostPhone(e.target.value)}
                  className="w-full text-xs font-medium p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Link hình ảnh & Preset */}
            <div>
              <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                Link hình ảnh căn nhà (phân cách bằng dấu phẩy)
              </label>
              <input
                type="text"
                placeholder="https://images.unsplash.com/photo-..."
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full text-xs p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 mb-2"
              />
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-gray-400">Gợi ý ảnh mẫu:</span>
                {PRESET_IMAGES.map((preset, idx) => (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => setImageUrl(preset.url)}
                    className="text-[11px] bg-slate-100 hover:bg-blue-100 text-slate-700 hover:text-blue-700 px-2.5 py-0.5 rounded-lg border border-slate-200 transition"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tiện nghi có sẵn */}
            <div>
              <label className="block text-xs font-bold uppercase text-gray-700 mb-1.5">
                Tiện nghi & Trang thiết bị
              </label>
              <div className="grid grid-cols-2 gap-2">
                {AMENITY_OPTIONS.map((item, idx) => {
                  const isSelected = selectedAmenities.includes(item);
                  return (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => toggleAmenity(item)}
                      className={`flex items-center space-x-2 p-2 rounded-xl text-xs font-medium border text-left transition ${
                        isSelected
                          ? 'bg-blue-50 border-blue-300 text-blue-700 font-bold'
                          : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <div className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${isSelected ? 'bg-blue-600 text-white' : 'border border-gray-300'}`}>
                        {isSelected && <Check size={12} />}
                      </div>
                      <span className="truncate">{item}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mô tả */}
            <div>
              <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                Mô tả thêm về căn nhà
              </label>
              <textarea
                rows={3}
                placeholder="Mô tả không gian, an ninh, nội thất, khu dân cư..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full text-xs p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Submit: Chuyển sang Bước 2 Thanh toán */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold rounded-2xl text-xs uppercase tracking-wider transition shadow-lg shadow-blue-500/25 active:scale-98 flex items-center justify-center space-x-2"
              >
                <CreditCard size={16} />
                <span>Tiếp Tục: Thanh Toán Phí Đăng Tin ({LISTING_FEE.toLocaleString('vi-VN')} ₫)</span>
              </button>
              <p className="text-[11px] text-gray-400 text-center mt-2">
                🔒 Tin đăng chỉ được kích hoạt hiển thị công khai sau khi hoàn tất thanh toán phí niêm yết
              </p>
            </div>

          </form>
        )}

        {/* STEP 2: THANH TOÁN PHÍ ĐĂNG BÀI */}
        {step === 'payment' && (
          <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
            {isSuccess ? (
              <div className="p-10 text-center space-y-4">
                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto animate-bounce">
                  <Check size={40} />
                </div>
                <h3 className="text-2xl font-bold text-gray-800">Thanh toán & Đăng tin thành công!</h3>
                <p className="text-gray-500 text-sm">
                  Bài đăng <strong>"{title}"</strong> đã được xuất bản chính thức lên trang chủ.
                  Chỉ tài khoản của bạn (<strong>{currentUser.email}</strong>) mới có quyền xóa bài đăng này.
                </p>
              </div>
            ) : (
              <>
                {/* Tóm tắt bài đăng chuẩn bị xuất bản */}
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl flex items-center space-x-4">
                  <div className="w-20 h-16 rounded-xl bg-gray-200 overflow-hidden shrink-0">
                    <img 
                      src={imageUrl || PRESET_IMAGES[0].url} 
                      alt={title} 
                      className="w-full h-full object-cover" 
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-gray-900 truncate">{title}</h4>
                    <p className="text-xs text-gray-500 truncate">{address || location}</p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-xs font-bold text-blue-600">
                        {Number(price).toLocaleString('vi-VN')} ₫/tháng
                      </span>
                      <span className="text-[11px] text-gray-400">• Người đăng: {currentUser.name}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[11px] text-gray-500 block">Phí niêm yết:</span>
                    <span className="text-base font-black text-rose-600">
                      {LISTING_FEE.toLocaleString('vi-VN')} ₫
                    </span>
                  </div>
                </div>

                {/* Chọn phương thức thanh toán */}
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-700 mb-2">
                    Phương thức thanh toán phí đăng bài
                  </label>
                  <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-xl mb-4">
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod('qr');
                        setPaymentError('');
                      }}
                      className={`flex items-center justify-center py-2 px-3 rounded-lg text-xs font-bold transition space-x-1.5 ${
                        paymentMethod === 'qr'
                          ? 'bg-white text-blue-600 shadow-sm'
                          : 'text-gray-500 hover:text-gray-800'
                      }`}
                    >
                      <QrCode size={16} />
                      <span>Quét mã VietQR Pay</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod('card');
                        setPaymentError('');
                      }}
                      className={`flex items-center justify-center py-2 px-3 rounded-lg text-xs font-bold transition space-x-1.5 ${
                        paymentMethod === 'card'
                          ? 'bg-white text-blue-600 shadow-sm'
                          : 'text-gray-500 hover:text-gray-800'
                      }`}
                    >
                      <CreditCard size={16} />
                      <span>Thẻ Visa / Master</span>
                    </button>
                  </div>

                  {/* QR Method */}
                  {paymentMethod === 'qr' ? (
                    <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs">
                      <QrPaymentSection
                        amount={LISTING_FEE}
                        transferNote={`DANGTIN ${currentUser.name ? currentUser.name.slice(0, 10).replace(/\s+/g, '') : 'CHUNHA'}`}
                        transferRef={transferRef}
                        onTransferRefChange={setTransferRef}
                        hasConfirmedTransfer={hasConfirmedTransfer}
                        onConfirmToggle={setHasConfirmedTransfer}
                      />
                    </div>
                  ) : (
                    /* Card Method */
                    <div className="space-y-3 text-left bg-gray-50 p-4 rounded-2xl border border-gray-200">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Số thẻ tín dụng / ghi nợ
                        </label>
                        <div className="relative">
                          <CreditCard size={16} className="absolute left-3 top-2.5 text-gray-400" />
                          <input
                            type="text"
                            placeholder="4111 2222 3333 4444"
                            maxLength={19}
                            value={cardNumber}
                            onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                            className="w-full pl-9 p-2 bg-white border rounded-lg text-xs font-mono outline-none focus:ring-2 focus:ring-blue-600"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Tên chủ thẻ (Không dấu)
                        </label>
                        <input
                          type="text"
                          placeholder="NGUYEN VAN A"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value.toUpperCase())}
                          className="w-full p-2 bg-white border rounded-lg text-xs outline-none uppercase focus:ring-2 focus:ring-blue-600"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Hạn thẻ (MM/YY)
                          </label>
                          <input
                            type="text"
                            placeholder="12/28"
                            maxLength={5}
                            value={expiry}
                            onChange={(e) => setExpiry(formatCardExpiry(e.target.value))}
                            className="w-full p-2 bg-white border rounded-lg text-xs font-mono outline-none focus:ring-2 focus:ring-blue-600"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Mã CVV
                          </label>
                          <input
                            type="password"
                            placeholder="123"
                            maxLength={3}
                            value={cvv}
                            onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                            className="w-full p-2 bg-white border rounded-lg text-xs font-mono outline-none focus:ring-2 focus:ring-blue-600"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {paymentError && (
                  <p className="text-xs font-bold text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200 text-center">
                    ⚠️ {paymentError}
                  </p>
                )}

                {/* Actions */}
                <div className="flex items-center space-x-3 pt-3 border-t">
                  <button
                    type="button"
                    onClick={() => setStep('form')}
                    disabled={isProcessing}
                    className="flex-1 py-3 border border-gray-300 hover:bg-gray-50 text-gray-700 font-bold rounded-xl text-xs transition flex items-center justify-center space-x-1.5 disabled:opacity-50"
                  >
                    <ArrowLeft size={16} />
                    <span>Quay lại chỉnh sửa</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleConfirmPayment}
                    disabled={isProcessing}
                    className="flex-[2] py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold rounded-xl text-xs transition shadow-lg shadow-blue-500/25 active:scale-98 disabled:opacity-50 flex items-center justify-center space-x-2"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Đang xác thực thanh toán...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={16} />
                        <span>Xác nhận đã thanh toán {LISTING_FEE.toLocaleString('vi-VN')} ₫</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="flex items-center justify-center space-x-1.5 text-[11px] text-gray-400">
                  <Lock size={12} />
                  <span>Chỉ người đăng bài mới có quyền xóa bài đăng sau khi xuất bản</span>
                </div>
              </>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default CreatePropertyModal;
