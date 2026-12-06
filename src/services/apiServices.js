import axiosClient from './axiosClient';

/**
 * Service API Bất động sản (Properties)
 */
export const propertyService = {
  /**
   * Lấy danh sách bất động sản kèm phân trang và bộ lọc
   * @param {Object} params - { location, category, priceRange, duration, bedrooms, sortBy, page, limit }
   */
  getAll: (params = {}) => {
    return axiosClient.get('/properties', { params });
  },

  /**
   * Lấy chi tiết một căn nhà theo ID
   * @param {string|number} id
   */
  getById: (id) => {
    return axiosClient.get(`/properties/${id}`);
  },

  /**
   * Đăng tin cho thuê nhà mới
   * @param {Object} data
   */
  create: (data) => {
    return axiosClient.post('/properties', data);
  },

  /**
   * Xóa tin đăng cho thuê
   * @param {string|number} id
   */
  delete: (id) => {
    return axiosClient.delete(`/properties/${id}`);
  }
};

/**
 * Service API Hợp đồng & Đặt thuê (Bookings / Contracts)
 */
export const bookingService = {
  /**
   * Lấy toàn bộ danh sách hợp đồng thuê
   */
  getAll: () => {
    return axiosClient.get('/bookings');
  },

  /**
   * Tạo hợp đồng thuê nhà dài hạn mới
   * @param {Object} data
   */
  create: (data) => {
    return axiosClient.post('/bookings', data);
  },

  /**
   * Hủy / Thanh lý hợp đồng thuê
   * @param {string|number} id
   */
  cancel: (id) => {
    return axiosClient.delete(`/bookings/${id}`);
  },

  /**
   * Cập nhật trạng thái hợp đồng (gia hạn, đã nhận nhà, thanh lý)
   * @param {string|number} id
   * @param {Object} data
   */
  updateStatus: (id, data) => {
    return axiosClient.put(`/bookings/${id}`, data);
  }
};

/**
 * Service API Xác thực người dùng (Auth)
 */
export const authService = {
  /**
   * Đăng nhập tài khoản
   * @param {string} email
   * @param {string} password
   */
  login: (email, password) => {
    return axiosClient.post('/auth/login', { email, password });
  },

  /**
   * Đăng ký tài khoản người dùng hoặc chủ nhà mới
   * @param {Object} userData - { name, email, password, role }
   */
  register: (userData) => {
    return axiosClient.post('/auth/register', userData);
  },

  /**
   * Gửi yêu cầu xác minh quên mật khẩu (nhận mã OTP)
   * @param {string} email
   */
  forgotPassword: (email) => {
    return axiosClient.post('/auth/forgot-password', { email });
  },

  /**
   * Xác minh mã OTP và đặt lại mật khẩu mới
   * @param {Object} data - { email, otp, newPassword }
   */
  resetPassword: (data) => {
    return axiosClient.post('/auth/reset-password', data);
  }
};

/**
 * Service API Đánh giá & Bình luận (Reviews)
 */
export const reviewService = {
  /**
   * Lấy danh sách đánh giá theo ID căn nhà
   * @param {string|number} propertyId
   */
  getByProperty: (propertyId) => {
    return axiosClient.get('/reviews', { params: { propertyId } });
  },

  /**
   * Gửi đánh giá mới
   * @param {Object} data - { propertyId, userName, userAvatar, rating, comment }
   */
  create: (data) => {
    return axiosClient.post('/reviews', data);
  }
};

/**
 * Service API Danh sách yêu thích (Wishlist)
 */
export const wishlistService = {
  /**
   * Lấy danh sách ID các căn nhà yêu thích
   */
  getAll: () => {
    return axiosClient.get('/wishlist');
  },

  /**
   * Thêm hoặc xóa căn nhà khỏi danh sách yêu thích
   * @param {number|string} propertyId
   */
  toggle: (propertyId) => {
    return axiosClient.post('/wishlist', { propertyId });
  }
};
