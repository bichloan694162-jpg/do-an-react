import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import Pagination from './components/common/Pagination';
import PropertyCard from './features/properties/components/PropertyCard';
import PropertyFilter from './features/properties/components/PropertyFilter';
import PropertyDetail from './features/properties/PropertyDetail';
import MyBookings from './features/bookings/MyBookings';
import AuthModal from './features/auth/components/AuthModal';
import CreatePropertyModal from './features/properties/components/CreatePropertyModal';
import { ToastProvider, useToast } from './context/ToastContext';
import { propertyService, bookingService, wishlistService } from './services/apiServices';
import { Sparkles, CheckCircle2, Search } from 'lucide-react';

// Hero Section Component
function HeroSection() {
  return (
    <div className="relative bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 text-white overflow-hidden py-20 md:py-24 px-4 sm:px-6 lg:px-8">
      {/* Background Decorative Blobs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      
      <div className="max-w-5xl mx-auto text-center relative z-10 space-y-5">
        <div className="inline-flex items-center space-x-2 bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-bold px-3.5 py-1.5 rounded-full uppercase tracking-wider backdrop-blur-md">
          <Sparkles size={14} className="text-yellow-400" />
          <span>Giải pháp thuê nhà dài hạn 2026</span>
        </div>

        <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-white leading-tight">
          Tìm Kiếm Căn Hộ & Nhà Thuê <br className="hidden sm:inline" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-sky-300">
            Dài Hạn Trực Tiếp Chủ Nhà
          </span>
        </h1>

        <p className="text-sm sm:text-base md:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Hợp đồng thuê 3 - 24 tháng minh bạch, giá thuê niêm yết cố định, gọi điện trực tiếp chủ nhà,{' '}
          <span className="text-yellow-300 font-bold underline decoration-yellow-400/60">
            không áp dụng ngày đặt / trả phòng
          </span>.
        </p>

        {/* Highlight Trust Badges */}
        <div className="pt-4 flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs font-semibold text-slate-300">
          <span className="flex items-center">
            <CheckCircle2 size={16} className="text-emerald-400 mr-1.5" />
            100% Chủ nhà xác thực CCCD
          </span>
          <span className="flex items-center">
            <CheckCircle2 size={16} className="text-emerald-400 mr-1.5" />
            Hợp đồng điện tử có giá trị pháp lý
          </span>
          <span className="flex items-center">
            <CheckCircle2 size={16} className="text-emerald-400 mr-1.5" />
            Ưu đãi giảm 5% khi thanh toán năm
          </span>
        </div>
      </div>
    </div>
  );
}

// Home Page Component
function HomeContent({
  properties,
  loading,
  pagination,
  filters,
  wishlist,
  currentUser,
  onFilterChange,
  onResetFilters,
  onPageChange,
  onPageSizeChange,
  onToggleFavorite,
  onDeleteProperty
}) {
  return (
    <div>
      <HeroSection />

      {/* Floating Modern Filter Bar */}
      <div className="px-4">
        <PropertyFilter
          filters={filters}
          onFilterChange={onFilterChange}
          onResetFilters={onResetFilters}
          totalResults={pagination.totalItems}
        />
      </div>

      {/* Property Listings Section */}
      <section id="property-list-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        
        {/* Section Heading & Result Stats */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center space-x-2 mb-1">
              <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
                Mạng lưới toàn quốc
              </span>
              <span className="text-xs text-gray-400 font-medium">
                Cập nhật liên tục 24/7 qua Axios API
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
              Danh sách nhà & căn hộ cho thuê dài hạn
            </h2>
          </div>

          <div className="text-sm text-gray-600 bg-gray-50 border border-gray-200 px-4 py-2 rounded-xl">
            Tổng cộng: <strong className="text-blue-600">{pagination.totalItems}</strong> căn nhà phù hợp
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="min-h-[350px] flex flex-col items-center justify-center space-y-3 py-16">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm font-semibold text-gray-500">Đang đồng bộ dữ liệu qua Axios API...</p>
          </div>
        ) : properties.length === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-3xl border border-gray-200/80 p-12 text-center max-w-md mx-auto shadow-sm">
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Search size={30} />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-1">Không tìm thấy căn nhà phù hợp</h3>
            <p className="text-xs text-gray-500 mb-5">
              Hãy thử thay đổi từ khóa tìm kiếm hoặc bấm đặt lại bộ lọc để xem toàn bộ danh sách.
            </p>
            <button
              onClick={onResetFilters}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition"
            >
              Đặt lại toàn bộ bộ lọc
            </button>
          </div>
        ) : (
          /* Property Grid */
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {properties.map((item) => (
                <PropertyCard
                  key={item.id}
                  property={item}
                  isFavorite={wishlist.includes(Number(item.id))}
                  onToggleFavorite={onToggleFavorite}
                  onDelete={onDeleteProperty}
                  currentUser={currentUser}
                />
              ))}
            </div>

            {/* Material-UI & Modern Pagination */}
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              totalItems={pagination.totalItems}
              pageSize={pagination.limit}
              onPageChange={onPageChange}
              onPageSizeChange={onPageSizeChange}
            />
          </>
        )}

      </section>
    </div>
  );
}

// Inner App with Context Hooks
function AppContent() {
  const { addToast } = useToast();

  // Application States
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 8,
    totalItems: 0,
    totalPages: 1
  });

  const [filters, setFilters] = useState({
    location: '',
    category: 'all',
    priceRange: 'all',
    duration: 'all',
    bedrooms: 'all',
    sortBy: 'newest',
    page: 1,
    limit: 8
  });

  const [wishlist, setWishlist] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  // Modal States
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Load User & Wishlist on Init
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('longrent_auth_user');
      if (storedUser) {
        setCurrentUser(JSON.parse(storedUser));
      }
    } catch (e) {
      console.error(e);
    }

    // Load initial wishlist via Axios
    wishlistService.getAll().then((res) => {
      if (res.success) setWishlist(res.data);
    }).catch(() => {});

    // Load initial bookings via Axios
    bookingService.getAll().then((res) => {
      if (res.success) setBookings(res.data);
    }).catch(() => {});
  }, []);

  // Fetch properties via Axios API whenever filters or pagination change
  const fetchProperties = useCallback(async () => {
    try {
      setLoading(true);
      const res = await propertyService.getAll(filters);
      if (res.success) {
        setProperties(res.data);
        setPagination(res.pagination);
      }
    } catch (err) {
      console.error('Lỗi Axios API lấy properties:', err);
      addToast('Không thể kết nối đến máy chủ API!', 'error');
    } finally {
      setLoading(false);
    }
  }, [filters, addToast]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  // ==========================================
  // BUSINESS LOGIC HANDLERS (HANDLE NGHIỆP VỤ)
  // ==========================================

  // Handle Search & Filter Change
  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  // Handle Reset Filter
  const handleResetFilters = () => {
    setFilters({
      location: '',
      category: 'all',
      priceRange: 'all',
      duration: 'all',
      bedrooms: 'all',
      sortBy: 'newest',
      page: 1,
      limit: filters.limit || 8
    });
  };

  // Handle Pagination Page Change
  const handlePageChange = (newPage) => {
    setFilters((prev) => ({ ...prev, page: newPage }));
  };

  // Handle Pagination Page Size Change
  const handlePageSizeChange = (newLimit) => {
    setFilters((prev) => ({ ...prev, limit: newLimit, page: 1 }));
  };

  // Handle Toggle Favorite (Wishlist)
  const handleToggleFavorite = async (propertyId) => {
    try {
      const res = await wishlistService.toggle(propertyId);
      if (res.success) {
        setWishlist(res.data);
        addToast(res.message, 'success');
      }
    } catch (err) {
      addToast('Lỗi cập nhật yêu thích', 'error');
    }
  };

  // Handle Add Property (Host)
  const handleAddProperty = (newProperty) => {
    // Refresh properties list via Axios
    fetchProperties();
  };

  // Handle Delete Property (CHỈ CHỦ NHÀ ĐĂNG BÀI MỚI ĐƯỢC XÓA - NGƯỜI THUÊ KHÔNG ĐƯỢC XÓA)
  const handleDeleteProperty = async (propertyId) => {
    if (!currentUser) {
      addToast('Vui lòng đăng nhập tài khoản Chủ nhà để quản lý bài đăng!', 'warning');
      setIsAuthOpen(true);
      return;
    }

    if (currentUser.role !== 'host') {
      addToast('Tài khoản Người thuê không có quyền xóa bài đăng!', 'error');
      return;
    }

    const targetProp = properties.find((p) => String(p.id) === String(propertyId));
    
    // Kiểm tra quyền sở hữu
    if (targetProp) {
      const isOwner =
        (targetProp.creatorId && String(targetProp.creatorId) === String(currentUser.id)) ||
        (targetProp.creatorEmail && currentUser.email && targetProp.creatorEmail.toLowerCase() === currentUser.email.toLowerCase());

      if (!isOwner) {
        addToast('Bạn không có quyền xóa bài đăng này! Chỉ người đăng bài mới được xóa.', 'error');
        return;
      }
    }

    if (window.confirm('Bạn có chắc chắn muốn xóa bài đăng này của bạn không?')) {
      try {
        const res = await propertyService.delete(propertyId);
        if (res.success) {
          addToast(res.message || 'Đã xóa bài đăng của bạn thành công!', 'info');
          fetchProperties();
        }
      } catch (err) {
        addToast(err?.response?.data?.message || err?.message || 'Lỗi khi xóa bài đăng!', 'error');
      }
    }
  };

  // Mở modal Đăng tin: ĐĂNG NHẬP VỚI VAI TRÒ CHỦ NHÀ MỚI ĐƯỢC ĐĂNG TIN (NGƯỜI THUÊ KHÔNG ĐƯỢC ĐĂNG TIN)
  const handleOpenCreateProperty = () => {
    if (!currentUser) {
      addToast('Vui lòng đăng nhập tài khoản Chủ nhà (Host) trước khi đăng tin!', 'warning');
      setIsAuthOpen(true);
      return;
    }

    if (currentUser.role !== 'host') {
      addToast('Tài khoản Người thuê không có quyền đăng tin! Vui lòng sử dụng tài khoản Chủ nhà (Host).', 'error');
      return;
    }

    setIsCreateOpen(true);
  };

  // Handle Booking Create
  const handleAddBooking = async (bookingData) => {
    try {
      const res = await bookingService.create(bookingData);
      if (res.success) {
        setBookings((prev) => [res.data, ...prev]);
      }
    } catch (err) {
      console.error('Lỗi Axios API booking:', err);
    }
  };

  // Handle Booking Cancel
  const handleCancelBooking = async (bookingId) => {
    try {
      const res = await bookingService.cancel(bookingId);
      if (res.success) {
        setBookings((prev) => prev.filter((b) => b.id !== bookingId));
      }
    } catch (err) {
      console.error('Lỗi khi hủy booking:', err);
    }
  };

  // Handle Auth Login / Register Success
  const handleLoginSuccess = (userData) => {
    setCurrentUser(userData);
    localStorage.setItem('longrent_auth_user', JSON.stringify(userData));
  };

  // Handle Logout
  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('longrent_auth_user');
    addToast('Đã đăng xuất tài khoản thành công!', 'info');
  };

  return (
    <Router>
      <div className="min-h-screen bg-slate-50/60 text-gray-900 font-sans flex flex-col justify-between">
        
        {/* Top Navbar */}
        <Navbar
          currentUser={currentUser}
          bookingsCount={bookings.length}
          wishlistCount={wishlist.length}
          onOpenAuth={() => setIsAuthOpen(true)}
          onOpenCreate={handleOpenCreateProperty}
          onLogout={handleLogout}
        />

        {/* Main Routes */}
        <main className="flex-1">
          <Routes>
            <Route
              path="/"
              element={
                <HomeContent
                  properties={properties}
                  loading={loading}
                  pagination={pagination}
                  filters={filters}
                  wishlist={wishlist}
                  currentUser={currentUser}
                  onFilterChange={handleFilterChange}
                  onResetFilters={handleResetFilters}
                  onPageChange={handlePageChange}
                  onPageSizeChange={handlePageSizeChange}
                  onToggleFavorite={handleToggleFavorite}
                  onDeleteProperty={handleDeleteProperty}
                />
              }
            />

            <Route
              path="/property/:id"
              element={
                <PropertyDetail
                  currentUser={currentUser}
                  onRequireAuth={() => setIsAuthOpen(true)}
                  onAddBooking={handleAddBooking}
                />
              }
            />

            <Route
              path="/my-bookings"
              element={
                <MyBookings
                  bookings={bookings}
                  onCancelBooking={handleCancelBooking}
                />
              }
            />
          </Routes>
        </main>

        {/* Footer */}
        <Footer />

        {/* Auth Modal */}
        <AuthModal
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          onLoginSuccess={handleLoginSuccess}
        />

        {/* Create Property Modal */}
        <CreatePropertyModal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          onAddProperty={handleAddProperty}
          currentUser={currentUser}
          onOpenAuth={() => setIsAuthOpen(true)}
        />

      </div>
    </Router>
  );
}

// Root App with ToastProvider
function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}

export default App;
