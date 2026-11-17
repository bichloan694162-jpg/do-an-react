import React, { useState } from 'react';
import { Search, MapPin, Clock, DollarSign } from 'lucide-react';

const SearchForm = ({ onSearch }) => {
  const [location, setLocation] = useState('');
  const [duration, setDuration] = useState('all');
  const [priceRange, setPriceRange] = useState('all');

  const handleSearch = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch({ location, duration, priceRange });
    }
  };

  return (
    <div className="bg-white p-4 rounded-2xl md:rounded-full shadow-lg max-w-4xl mx-auto -mt-8 relative z-10 border border-gray-200">
      <form onSubmit={handleSearch} className="flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Location Input */}
        <div className="flex-1 flex items-center px-4 py-2 border-b md:border-b-0 md:border-r border-gray-200 w-full">
          <MapPin className="text-blue-600 mr-2 shrink-0" size={20} />
          <div className="w-full">
            <label className="block text-xs font-bold text-gray-700 uppercase">Khu vực / Địa điểm</label>
            <input 
              type="text" 
              placeholder="Bạn muốn thuê nhà ở đâu? (Hà Nội, Nha Trang...)" 
              className="w-full outline-none text-gray-800 bg-transparent text-sm placeholder-gray-400"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
        </div>

        {/* Contract Duration (Thay thế cho ngày tháng nhận/trả phòng) */}
        <div className="flex-1 flex items-center px-4 py-2 border-b md:border-b-0 md:border-r border-gray-200 w-full">
          <Clock className="text-blue-600 mr-2 shrink-0" size={20} />
          <div className="w-full">
            <label className="block text-xs font-bold text-gray-700 uppercase">Thời hạn hợp đồng</label>
            <select 
              className="w-full outline-none text-gray-800 bg-transparent text-sm cursor-pointer"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            >
              <option value="all">Tất cả thời hạn</option>
              <option value="1">Từ 1 tháng trở lên</option>
              <option value="3">Từ 3 tháng trở lên</option>
              <option value="6">Từ 6 tháng trở lên</option>
              <option value="12">Từ 1 năm (12 tháng)</option>
            </select>
          </div>
        </div>

        {/* Price Range Filter */}
        <div className="flex-1 flex items-center px-4 py-2 w-full">
          <DollarSign className="text-blue-600 mr-2 shrink-0" size={20} />
          <div className="w-full">
            <label className="block text-xs font-bold text-gray-700 uppercase">Khoảng giá thuê / tháng</label>
            <select 
              className="w-full outline-none text-gray-800 bg-transparent text-sm cursor-pointer"
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
            >
              <option value="all">Tất cả mức giá</option>
              <option value="under5">Dưới 5 triệu / tháng</option>
              <option value="5to10">5 - 10 triệu / tháng</option>
              <option value="10to15">10 - 15 triệu / tháng</option>
              <option value="above15">Trên 15 triệu / tháng</option>
            </select>
          </div>
        </div>

        {/* Submit Button */}
        <div className="px-2 w-full md:w-auto">
          <button 
            type="submit" 
            className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl md:rounded-full px-6 py-3 flex items-center justify-center font-medium transition shadow-md"
          >
            <Search size={18} className="mr-2" />
            <span>Tìm nhà ngay</span>
          </button>
        </div>

      </form>
    </div>
  );
};

export default SearchForm;
