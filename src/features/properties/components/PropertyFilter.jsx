import React from 'react';
import { 
  Search, MapPin, DollarSign, Bed, SlidersHorizontal, 
  RotateCcw, Sparkles, Building, Home, Castle, Compass 
} from 'lucide-react';

const CATEGORIES = [
  { id: 'all', label: 'Tất cả loại hình', icon: Compass },
  { id: 'apartment', label: 'Căn hộ chung cư', icon: Building },
  { id: 'studio', label: 'Studio tiện nghi', icon: Sparkles },
  { id: 'house', label: 'Nhà nguyên căn', icon: Home },
  { id: 'villa', label: 'Biệt thự / Villa', icon: Castle }
];

const POPULAR_LOCATIONS = [
  'Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng', 'Nha Trang', 'Đà Lạt', 'Hội An'
];

const PropertyFilter = ({
  filters,
  onFilterChange,
  onResetFilters,
  totalResults = 0
}) => {
  const handleInputChange = (field, value) => {
    onFilterChange({ ...filters, [field]: value, page: 1 });
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-200/80 p-5 md:p-6 shadow-xl shadow-slate-200/50 -mt-10 relative z-20 max-w-6xl mx-auto backdrop-blur-sm">
      
      {/* Category Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-4 border-b border-gray-100 scrollbar-none">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isSelected = filters.category === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => handleInputChange('category', cat.id)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all duration-200 ${
                isSelected
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-100'
              }`}
            >
              <Icon size={16} />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Filter Controls Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-5 items-end">
        
        {/* Location Search Input */}
        <div className="md:col-span-2">
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex items-center">
            <MapPin size={14} className="text-blue-600 mr-1" /> Khu vực / Địa điểm
          </label>
          <div className="relative">
            <Search size={18} className="absolute left-3.5 top-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Nhập quận huyện, thành phố (Hà Nội, TP.HCM, Nha Trang...)"
              value={filters.location}
              onChange={(e) => handleInputChange('location', e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 hover:bg-gray-100/80 focus:bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-800 outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>
        </div>

        {/* Price Range Selector */}
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex items-center">
            <DollarSign size={14} className="text-blue-600 mr-1" /> Mức giá thuê
          </label>
          <select
            value={filters.priceRange}
            onChange={(e) => handleInputChange('priceRange', e.target.value)}
            className="w-full py-3 px-3.5 bg-gray-50 hover:bg-gray-100/80 focus:bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-800 outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer"
          >
            <option value="all">Tất cả mức giá</option>
            <option value="under5">Dưới 5 triệu / tháng</option>
            <option value="5to10">5 - 10 triệu / tháng</option>
            <option value="10to20">10 - 20 triệu / tháng</option>
            <option value="above20">Trên 20 triệu / tháng</option>
          </select>
        </div>

        {/* Bedrooms Filter */}
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex items-center">
            <Bed size={14} className="text-blue-600 mr-1" /> Số phòng ngủ
          </label>
          <select
            value={filters.bedrooms}
            onChange={(e) => handleInputChange('bedrooms', e.target.value)}
            className="w-full py-3 px-3.5 bg-gray-50 hover:bg-gray-100/80 focus:bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-800 outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer"
          >
            <option value="all">Tất cả số phòng</option>
            <option value="1">1 phòng ngủ / Studio</option>
            <option value="2">2 phòng ngủ</option>
            <option value="3">3 phòng ngủ trở lên</option>
          </select>
        </div>

      </div>

      {/* Quick Location Tags & Sorting Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pt-4 mt-4 border-t border-gray-100 gap-3">
        {/* Popular Tags */}
        <div className="flex items-center space-x-1.5 flex-wrap">
          <span className="text-xs font-bold text-gray-400 mr-1">Gợi ý nhanh:</span>
          {POPULAR_LOCATIONS.map((city) => (
            <button
              key={city}
              onClick={() => handleInputChange('location', city)}
              className={`text-xs px-2.5 py-1 rounded-lg border transition ${
                filters.location === city
                  ? 'bg-blue-50 text-blue-700 border-blue-200 font-bold'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
              }`}
            >
              {city}
            </button>
          ))}
        </div>

        {/* Sort & Reset Buttons */}
        <div className="flex items-center space-x-2.5 w-full sm:w-auto justify-end">
          <div className="flex items-center space-x-1.5">
            <SlidersHorizontal size={14} className="text-gray-400" />
            <select
              value={filters.sortBy}
              onChange={(e) => handleInputChange('sortBy', e.target.value)}
              className="text-xs font-semibold text-gray-700 bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 outline-none cursor-pointer hover:bg-gray-100"
            >
              <option value="newest">Mới nhất</option>
              <option value="price-asc">Giá: Thấp đến Cao</option>
              <option value="price-desc">Giá: Cao đến Thấp</option>
              <option value="rating-desc">Đánh giá cao nhất</option>
            </select>
          </div>

          <button
            onClick={onResetFilters}
            className="flex items-center space-x-1 text-xs font-bold text-gray-500 hover:text-rose-600 bg-gray-50 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg border border-gray-200 transition"
            title="Xóa bộ lọc"
          >
            <RotateCcw size={13} />
            <span>Đặt lại</span>
          </button>
        </div>
      </div>

    </div>
  );
};

export default PropertyFilter;
