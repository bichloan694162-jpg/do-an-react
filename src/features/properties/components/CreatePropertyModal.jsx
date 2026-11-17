import React, { useState, useEffect } from 'react';
import { X, Plus, Check, Building } from 'lucide-react';
import { propertyService } from '../../../services/apiServices';
import { useToast } from '../../../context/ToastContext';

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

const CreatePropertyModal = ({ isOpen, onClose, onAddProperty, currentUser }) => {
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
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    if (currentUser?.name && !hostName) {
      setHostName(currentUser.name);
    }
    if (currentUser?.phone && !hostPhone) {
      setHostPhone(currentUser.phone);
    }
  }, [currentUser, hostName, hostPhone]);

  if (!isOpen) return null;

  const toggleAmenity = (item) => {
    if (selectedAmenities.includes(item)) {
      setSelectedAmenities(selectedAmenities.filter((a) => a !== item));
    } else {
      setSelectedAmenities([...selectedAmenities, item]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !price || !location) {
      addToast('Vui lòng điền đầy đủ các thông tin bắt buộc!', 'warning');
      return;
    }

    if (!hostPhone.trim()) {
      addToast('Vui lòng nhập số điện thoại chủ nhà để khách có thể liên hệ!', 'warning');
      return;
    }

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

    try {
      setSubmitting(true);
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
        hostName: hostName.trim() || 'Chủ nhà chính chủ',
        hostPhone: hostPhone.trim(),
        img: imagesList[0],
        images: imagesList,
        description: description.trim() || `Cho thuê ${title} dài hạn với đầy đủ tiện nghi, giá cả hợp lý, hợp đồng minh bạch và ổn định.`,
        amenities: selectedAmenities
      };

      // Gọi Axios API tạo mới
      const res = await propertyService.create(newPropertyPayload);
      if (res.success) {
        addToast('Đăng tin cho thuê nhà thành công (Axios API)!', 'success');
        if (onAddProperty) {
          onAddProperty(res.data);
        }
        onClose();
      }
    } catch (err) {
      addToast(err?.message || 'Có lỗi xảy ra khi tạo tin đăng!', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200 my-8">
        
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b bg-gray-50/80">
          <div>
            <h3 className="font-extrabold text-gray-900 text-lg flex items-center space-x-2">
              <Building size={20} className="text-blue-600" />
              <span>Đăng tin cho thuê nhà dài hạn</span>
            </h3>
            <p className="text-xs text-gray-500">
              Dữ liệu sẽ được lưu trữ và đồng bộ tự động qua Axios API Service
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition text-gray-400">
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          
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

          {/* Loại hình & Địa điểm */}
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
            {/* Quick Presets */}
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

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold rounded-2xl text-xs uppercase tracking-wider transition shadow-lg shadow-blue-500/25 active:scale-98 disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              <Plus size={16} />
              <span>{submitting ? 'Đang tạo qua Axios API...' : 'Đăng Tin Cho Thuê Ngay'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

export default CreatePropertyModal;
