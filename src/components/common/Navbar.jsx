import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Building2, FileText, Heart, PlusCircle, LogIn, 
  LogOut, Menu, X 
} from 'lucide-react';

const Navbar = ({ 
  currentUser, 
  bookingsCount = 0, 
  wishlistCount = 0, 
  onOpenAuth, 
  onOpenCreate, 
  onLogout 
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo Brand */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-700 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform duration-200">
              <Building2 size={24} className="stroke-[2.2]" />
            </div>
            <div>
              <span className="text-2xl font-black tracking-tight text-gray-900 group-hover:text-blue-600 transition-colors">
                Long<span className="text-blue-600">Rent</span>
              </span>
              <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest -mt-1">
                Cho thuê dài hạn
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            <Link
              to="/"
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                isActive('/') 
                  ? 'bg-blue-50 text-blue-600' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              Trang chủ
            </Link>

            {/* My Bookings / Hợp đồng */}
            <Link
              to="/my-bookings"
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center space-x-2 ${
                isActive('/my-bookings')
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <FileText size={17} />
              <span>Hợp đồng của tôi</span>
              {bookingsCount > 0 && (
                <span className="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-xs">
                  {bookingsCount}
                </span>
              )}
            </Link>

            {/* Wishlist Link */}
            <div className="relative">
              <span
                className="px-3.5 py-2 rounded-xl text-sm font-semibold text-gray-600 flex items-center space-x-1.5"
                title="Căn hộ đã lưu"
              >
                <Heart size={17} className={wishlistCount > 0 ? "fill-rose-500 text-rose-500" : "text-gray-400"} />
                <span>Yêu thích</span>
                {wishlistCount > 0 && (
                  <span className="bg-rose-500 text-white text-xs font-bold px-1.5 py-0.2 rounded-full">
                    {wishlistCount}
                  </span>
                )}
              </span>
            </div>
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Nút đăng tin cho thuê: Ẩn đối với Người thuê (chỉ hiện cho Khách chưa đăng nhập hoặc Chủ nhà) */}
            {(!currentUser || currentUser.role === 'host') && (
              <button
                onClick={onOpenCreate}
                className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-blue-500/20 hover:shadow-lg transition-all active:scale-95"
              >
                <PlusCircle size={18} />
                <span>Đăng tin cho thuê</span>
              </button>
            )}

            {/* User Account / Auth */}
            {currentUser ? (
              <div className="flex items-center space-x-3 pl-3 border-l border-gray-200">
                <div className="flex items-center space-x-2.5">
                  <img
                    src={currentUser.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser.name}`}
                    alt={currentUser.name}
                    className="w-10 h-10 rounded-full border-2 border-blue-500/30 object-cover bg-gray-50 shadow-xs"
                  />
                  <div className="text-left">
                    <p className="text-sm font-bold text-gray-900 leading-tight truncate max-w-[130px]">
                      {currentUser.name}
                    </p>
                    <span className="inline-block text-[11px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.2 rounded-md">
                      {currentUser.role === 'host' ? 'Chủ nhà (Host)' : 'Người thuê'}
                    </span>
                  </div>
                </div>

                <button
                  onClick={onLogout}
                  title="Đăng xuất"
                  className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="flex items-center space-x-2 border border-gray-300 hover:border-gray-400 bg-white text-gray-700 hover:text-gray-900 px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-gray-50 transition shadow-xs"
              >
                <LogIn size={18} className="text-blue-600" />
                <span>Đăng nhập</span>
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center space-x-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-gray-600 hover:bg-gray-100 transition"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-gray-200 px-4 pt-2 pb-6 space-y-3">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-gray-700 hover:bg-gray-100"
          >
            Trang chủ
          </Link>
          <Link
            to="/my-bookings"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-between px-3 py-2 rounded-lg text-base font-medium text-gray-700 hover:bg-gray-100"
          >
            <span>Hợp đồng của tôi</span>
            {bookingsCount > 0 && (
              <span className="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {bookingsCount}
              </span>
            )}
          </Link>
          {(!currentUser || currentUser.role === 'host') && (
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenCreate();
              }}
              className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white py-2.5 rounded-xl text-sm font-bold"
            >
              <PlusCircle size={18} />
              <span>Đăng tin cho thuê</span>
            </button>
          )}
          {currentUser ? (
            <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-8 h-8 rounded-full"
                />
                <div>
                  <div className="font-bold text-sm text-gray-800">{currentUser.name}</div>
                  <div className="text-xs text-gray-500">{currentUser.email}</div>
                </div>
              </div>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout();
                }}
                className="text-rose-600 text-sm font-semibold"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAuth();
              }}
              className="w-full border border-gray-300 py-2.5 rounded-xl text-sm font-bold text-gray-700"
            >
              Đăng nhập / Đăng ký
            </button>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
