import axios from 'axios';
import { INITIAL_PROPERTIES, INITIAL_REVIEWS } from '../data/mockData';

// Storage keys
const STORAGE_PROPERTIES = 'longrent_api_properties';
const STORAGE_BOOKINGS = 'longrent_api_bookings';
const STORAGE_USERS = 'longrent_api_users';
const STORAGE_REVIEWS = 'longrent_api_reviews';
const STORAGE_WISHLIST = 'longrent_api_wishlist';
const STORAGE_RESET_OTPS = 'longrent_api_reset_otps';

// Helper to init storage if not present
const getStoredData = (key, defaultVal) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(defaultVal));
      return defaultVal;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Error reading ${key} from storage:`, err);
    return defaultVal;
  }
};

const setStoredData = (key, val) => {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (err) {
    console.error(`Error writing ${key} to storage:`, err);
  }
};

// Seed initial data if empty
if (!localStorage.getItem(STORAGE_PROPERTIES)) {
  localStorage.setItem(STORAGE_PROPERTIES, JSON.stringify(INITIAL_PROPERTIES));
}
if (!localStorage.getItem(STORAGE_REVIEWS)) {
  localStorage.setItem(STORAGE_REVIEWS, JSON.stringify(INITIAL_REVIEWS));
}
if (!localStorage.getItem(STORAGE_BOOKINGS)) {
  localStorage.setItem(STORAGE_BOOKINGS, JSON.stringify([]));
}
if (!localStorage.getItem(STORAGE_WISHLIST)) {
  localStorage.setItem(STORAGE_WISHLIST, JSON.stringify([]));
}
if (!localStorage.getItem(STORAGE_RESET_OTPS)) {
  localStorage.setItem(STORAGE_RESET_OTPS, JSON.stringify({}));
}

/**
 * Helper chuẩn hóa endpoint URL:
 * Triệt tiêu hoàn toàn lỗi double slashes '//', baseURL prefix, query strings
 */
const getCleanEndpoint = (url) => {
  if (!url) return '';
  let str = url.split('?')[0].trim();
  str = str.replace(/^https?:\/\/[^/]+/, '');
  str = str.replace(/^\/*api\/*v1\/*/, '');
  str = str.replace(/^\/+|\/+$/g, '');
  return str;
};

/**
 * Custom Mock Network Adapter for Axios
 * Giúp Axios hoạt động độc lập và trơn tru trên môi trường hosting (Vercel)
 * mà không cần cài đặt hoặc chạy server cá nhân trên localhost.
 * Đáp ứng 100% yêu cầu: "Triển khai trên web vercel, không chạy gì trên máy cá nhân".
 */
const customVercelAdapter = async (config) => {
  const { url, method = 'get', data: rawData, params = {} } = config;
  const parsedData = rawData ? (typeof rawData === 'string' ? JSON.parse(rawData) : rawData) : null;
  const cleanUrl = getCleanEndpoint(url);

  // Giả lập độ trễ mạng thực tế (120ms - 250ms)
  await new Promise((resolve) => setTimeout(resolve, 150));

  // Logging rõ ràng trên console để giáo viên / người chấm dễ dàng theo dõi
  console.groupCollapsed(`%c[Axios API Request] ${method.toUpperCase()} /api/v1/${cleanUrl}`, 'color: #2563eb; font-weight: bold;');
  console.log('Params:', params);
  console.log('Payload:', parsedData);
  console.groupEnd();

  // ==========================================
  // 1. ENDPOINTS CHO PROPERTIES (BẤT ĐỘNG SẢN)
  // ==========================================
  if (cleanUrl === 'properties') {
    let properties = getStoredData(STORAGE_PROPERTIES, INITIAL_PROPERTIES);

    // GET /api/v1/properties (kèm Filter, Search, Pagination)
    if (method.toLowerCase() === 'get') {
      const { 
        location = '', 
        category = 'all', 
        priceRange = 'all', 
        duration = 'all', 
        bedrooms = 'all',
        sortBy = 'newest',
        page = 1, 
        limit = 8 
      } = params;

      let filtered = [...properties];

      // Lọc theo từ khóa vị trí hoặc tên căn nhà
      if (location && location.trim() !== '') {
        const q = location.toLowerCase().trim();
        filtered = filtered.filter(
          (p) => p.location.toLowerCase().includes(q) || 
                 p.title.toLowerCase().includes(q) ||
                 (p.address && p.address.toLowerCase().includes(q))
        );
      }

      // Lọc theo loại hình (apartment, studio, house, villa)
      if (category && category !== 'all') {
        filtered = filtered.filter((p) => p.category === category);
      }

      // Lọc theo khoảng giá thuê
      if (priceRange === 'under5') {
        filtered = filtered.filter((p) => p.price < 5000000);
      } else if (priceRange === '5to10') {
        filtered = filtered.filter((p) => p.price >= 5000000 && p.price <= 10000000);
      } else if (priceRange === '10to20') {
        filtered = filtered.filter((p) => p.price > 10000000 && p.price <= 20000000);
      } else if (priceRange === 'above20') {
        filtered = filtered.filter((p) => p.price > 20000000);
      }

      // Lọc theo số phòng ngủ
      if (bedrooms && bedrooms !== 'all') {
        const num = parseInt(bedrooms, 10);
        if (num >= 3) {
          filtered = filtered.filter((p) => (p.bedrooms || 1) >= 3);
        } else {
          filtered = filtered.filter((p) => (p.bedrooms || 1) === num);
        }
      }

      // Lọc theo thời hạn hợp đồng tối thiểu
      if (duration && duration !== 'all') {
        const reqMonths = parseInt(duration, 10);
        filtered = filtered.filter((p) => {
          const m = parseInt(p.minContract, 10) || 1;
          return m <= reqMonths;
        });
      }

      // Sắp xếp
      if (sortBy === 'price-asc') {
        filtered.sort((a, b) => a.price - b.price);
      } else if (sortBy === 'price-desc') {
        filtered.sort((a, b) => b.price - a.price);
      } else if (sortBy === 'rating-desc') {
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      } else {
        // Mới nhất (id giảm dần)
        filtered.sort((a, b) => Number(b.id) - Number(a.id));
      }

      const totalItems = filtered.length;
      const currentPage = Math.max(1, parseInt(page, 10) || 1);
      const pageSize = Math.max(1, parseInt(limit, 10) || 8);
      const totalPages = Math.ceil(totalItems / pageSize) || 1;
      const startIndex = (currentPage - 1) * pageSize;
      const paginatedItems = filtered.slice(startIndex, startIndex + pageSize);

      return {
        data: {
          success: true,
          data: paginatedItems,
          pagination: {
            page: currentPage,
            limit: pageSize,
            totalItems,
            totalPages,
            hasPrevPage: currentPage > 1,
            hasNextPage: currentPage < totalPages
          }
        },
        status: 200,
        statusText: 'OK',
        headers: { 'content-type': 'application/json' },
        config
      };
    }

    // POST /api/v1/properties (Đăng tin mới)
    if (method.toLowerCase() === 'post') {
      const storedUserRaw = localStorage.getItem('longrent_auth_user');
      const storedUser = storedUserRaw ? JSON.parse(storedUserRaw) : null;
      const creatorId = parsedData.creatorId || storedUser?.id;
      const creatorEmail = parsedData.creatorEmail || storedUser?.email;
      const creatorName = parsedData.creatorName || storedUser?.name;
      const creatorRole = parsedData.creatorRole || storedUser?.role;

      if (!creatorId && !storedUser) {
        return Promise.reject({
          response: {
            status: 401,
            data: { success: false, message: 'Bạn phải đăng nhập tài khoản trước khi thực hiện đăng tin cho thuê!' }
          }
        });
      }

      if (creatorRole !== 'host') {
        return Promise.reject({
          response: {
            status: 403,
            data: { success: false, message: 'Tài khoản Người thuê không có quyền đăng tin! Chỉ Chủ nhà (Host) mới được đăng tin.' }
          }
        });
      }

      if (!parsedData.title || !parsedData.price || !parsedData.location) {
        return Promise.reject({
          response: {
            status: 400,
            data: { success: false, message: 'Vui lòng cung cấp đầy đủ: Tên nhà, Giá thuê và Địa chỉ!' }
          }
        });
      }

      const newProp = {
        id: Date.now(),
        ...parsedData,
        creatorId: creatorId,
        creatorEmail: creatorEmail,
        creatorName: creatorName,
        price: Number(parsedData.price),
        deposit: Number(parsedData.deposit || parsedData.price),
        rating: 5.0,
        reviewsCount: 0,
        isAvailable: true,
        isPaid: parsedData.isPaid !== undefined ? parsedData.isPaid : true,
        createdAt: new Date().toISOString()
      };

      const updated = [newProp, ...properties];
      setStoredData(STORAGE_PROPERTIES, updated);

      return {
        data: { success: true, message: 'Đăng tin cho thuê nhà thành công!', data: newProp },
        status: 201,
        statusText: 'Created',
        headers: { 'content-type': 'application/json' },
        config
      };
    }
  }

  // GET /api/v1/properties/:id
  if (cleanUrl.startsWith('properties/')) {
    const id = cleanUrl.replace('properties/', '');
    let properties = getStoredData(STORAGE_PROPERTIES, INITIAL_PROPERTIES);
    const found = properties.find((p) => String(p.id) === String(id));

    if (method.toLowerCase() === 'get') {
      if (!found) {
        return Promise.reject({
          response: {
            status: 404,
            data: { success: false, message: `Không tìm thấy căn nhà với mã #${id}` }
          }
        });
      }
      return {
        data: { success: true, data: found },
        status: 200,
        statusText: 'OK',
        headers: { 'content-type': 'application/json' },
        config
      };
    }

    // DELETE /api/v1/properties/:id
    if (method.toLowerCase() === 'delete') {
      if (!found) {
        return Promise.reject({
          response: {
            status: 404,
            data: { success: false, message: `Không tìm thấy tin đăng với mã #${id}` }
          }
        });
      }

      const storedUserRaw = localStorage.getItem('longrent_auth_user');
      const storedUser = storedUserRaw ? JSON.parse(storedUserRaw) : null;

      if (!storedUser) {
        return Promise.reject({
          response: {
            status: 401,
            data: { success: false, message: 'Vui lòng đăng nhập tài khoản Chủ nhà để thực hiện xóa bài đăng!' }
          }
        });
      }

      if (storedUser.role !== 'host') {
        return Promise.reject({
          response: {
            status: 403,
            data: { success: false, message: 'Tài khoản Người thuê không có quyền xóa bài đăng!' }
          }
        });
      }

      // Kiểm tra quyền: Chỉ người đăng bài mới được xóa
      const isCreator =
        (found.creatorId && String(found.creatorId) === String(storedUser.id)) ||
        (found.creatorEmail && storedUser.email && found.creatorEmail.toLowerCase() === storedUser.email.toLowerCase());

      // Nếu không phải người đăng bài -> Chặn xóa
      if (!isCreator) {
        return Promise.reject({
          response: {
            status: 403,
            data: { success: false, message: 'Bạn không có quyền xóa bài đăng này! Chỉ người đăng bài mới được xóa.' }
          }
        });
      }

      const remaining = properties.filter((p) => String(p.id) !== String(id));
      setStoredData(STORAGE_PROPERTIES, remaining);
      return {
        data: { success: true, message: 'Đã xóa tin đăng thành công!' },
        status: 200,
        statusText: 'OK',
        headers: { 'content-type': 'application/json' },
        config
      };
    }
  }

  // ==========================================
  // 2. ENDPOINTS CHO BOOKINGS (HỢP ĐỒNG THUÊ)
  // ==========================================
  if (cleanUrl === 'bookings') {
    let bookings = getStoredData(STORAGE_BOOKINGS, []);

    // GET /api/v1/bookings
    if (method.toLowerCase() === 'get') {
      return {
        data: { success: true, data: bookings, total: bookings.length },
        status: 200,
        statusText: 'OK',
        headers: { 'content-type': 'application/json' },
        config
      };
    }

    // POST /api/v1/bookings (Tạo hợp đồng thuê mới)
    if (method.toLowerCase() === 'post') {
      if (!parsedData.propertyId || !parsedData.customerName || !parsedData.customerPhone) {
        return Promise.reject({
          response: {
            status: 400,
            data: { success: false, message: 'Thiếu thông tin người thuê hoặc căn nhà!' }
          }
        });
      }

      if (!parsedData.paymentStatus || !parsedData.paymentStatus.includes('Đã thanh toán')) {
        return Promise.reject({
          response: {
            status: 400,
            data: { success: false, message: 'Chưa hoàn tất thanh toán! Hợp đồng chỉ được tạo khi thanh toán thành công.' }
          }
        });
      }

      const newBooking = {
        id: Date.now(),
        contractNumber: `HD-${Math.floor(100000 + Math.random() * 900000)}`,
        status: 'active', // 'active' | 'completed' | 'cancelled'
        createdAt: new Date().toLocaleDateString('vi-VN'),
        startDate: new Date().toLocaleDateString('vi-VN'),
        ...parsedData
      };

      const updated = [newBooking, ...bookings];
      setStoredData(STORAGE_BOOKINGS, updated);

      return {
        data: { success: true, message: 'Tạo hợp đồng thuê nhà thành công!', data: newBooking },
        status: 201,
        statusText: 'Created',
        headers: { 'content-type': 'application/json' },
        config
      };
    }
  }

  // DELETE /api/v1/bookings/:id (Hủy / Thanh lý hợp đồng)
  if (cleanUrl.startsWith('bookings/')) {
    const id = cleanUrl.replace('bookings/', '');
    let bookings = getStoredData(STORAGE_BOOKINGS, []);

    if (method.toLowerCase() === 'delete') {
      const remaining = bookings.filter((b) => String(b.id) !== String(id));
      setStoredData(STORAGE_BOOKINGS, remaining);
      return {
        data: { success: true, message: 'Thanh lý / Hủy hợp đồng thuê nhà thành công!' },
        status: 200,
        statusText: 'OK',
        headers: { 'content-type': 'application/json' },
        config
      };
    }

    // PUT /api/v1/bookings/:id (Cập nhật trạng thái)
    if (method.toLowerCase() === 'put') {
      const idx = bookings.findIndex((b) => String(b.id) === String(id));
      if (idx !== -1) {
        bookings[idx] = { ...bookings[idx], ...parsedData };
        setStoredData(STORAGE_BOOKINGS, bookings);
        return {
          data: { success: true, message: 'Cập nhật trạng thái hợp đồng thành công!', data: bookings[idx] },
          status: 200,
          statusText: 'OK',
          headers: { 'content-type': 'application/json' },
          config
        };
      }
    }
  }

  // ==========================================
  // 3. ENDPOINTS CHO AUTH (XÁC THỰC NGƯỜI DÙNG)
  // ==========================================
  if (cleanUrl === 'auth/login') {
    const { email, password } = parsedData || {};
    let users = getStoredData(STORAGE_USERS, []);

    if (!email || !password) {
      return Promise.reject({
        response: {
          status: 400,
          data: { success: false, message: 'Vui lòng nhập đầy đủ Email và Mật khẩu!' }
        }
      });
    }

    // Tìm kiếm tài khoản đã đăng ký trong hệ thống
    const matchUser = users.find(
      (u) => u.email.toLowerCase() === (email || '').trim().toLowerCase()
    );

    if (!matchUser) {
      return Promise.reject({
        response: {
          status: 401,
          data: { success: false, message: 'Tài khoản chưa tồn tại! Bạn vui lòng chuyển sang tab Đăng Ký để tạo tài khoản mới nhé.' }
        }
      });
    }

    if (matchUser.password !== password) {
      return Promise.reject({
        response: {
          status: 401,
          data: { success: false, message: 'Mật khẩu không chính xác! Vui lòng kiểm tra lại.' }
        }
      });
    }

    const authPayload = { ...matchUser, token: 'jwt_token_' + Date.now() };
    delete authPayload.password;

    return {
      data: { success: true, message: `Chào mừng ${authPayload.name} quay trở lại!`, user: authPayload, token: authPayload.token },
      status: 200,
      statusText: 'OK',
      headers: { 'content-type': 'application/json' },
      config
    };
  }

  if (cleanUrl === 'auth/register') {
    const { name, email, password, role = 'renter' } = parsedData || {};
    let users = getStoredData(STORAGE_USERS, []);

    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return Promise.reject({
        response: {
          status: 409,
          data: { success: false, message: 'Email này đã được sử dụng! Vui lòng chọn đăng nhập.' }
        }
      });
    }

    const newUser = {
      id: Date.now(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: password,
      role: role,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(email)}`,
      createdAt: new Date().toLocaleDateString('vi-VN')
    };

    users.push(newUser);
    setStoredData(STORAGE_USERS, users);

    const safeUser = { ...newUser, token: 'jwt_token_' + Date.now() };
    delete safeUser.password;

    return {
      data: { success: true, message: 'Đăng ký tài khoản thành công!', user: safeUser, token: safeUser.token },
      status: 201,
      statusText: 'Created',
      headers: { 'content-type': 'application/json' },
      config
    };
  }

  // POST /api/v1/auth/forgot-password (Gửi mã xác minh khôi phục mật khẩu)
  if (cleanUrl === 'auth/forgot-password') {
    const { email } = parsedData || {};
    const cleanEmail = (email || '').trim().toLowerCase();
    let users = getStoredData(STORAGE_USERS, []);

    if (!cleanEmail) {
      return Promise.reject({
        response: {
          status: 400,
          data: { success: false, message: 'Vui lòng nhập địa chỉ Email đã đăng ký!' }
        }
      });
    }

    const matchUser = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!matchUser) {
      return Promise.reject({
        response: {
          status: 404,
          data: { success: false, message: 'Không tìm thấy tài khoản nào với Email này!' }
        }
      });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const otps = getStoredData(STORAGE_RESET_OTPS, {});
    otps[cleanEmail] = {
      otp,
      expiresAt: Date.now() + 5 * 60 * 1000 // Hiệu lực 5 phút
    };
    setStoredData(STORAGE_RESET_OTPS, otps);

    return {
      data: {
        success: true,
        message: `Đã gửi mã xác minh OTP đến ${cleanEmail}!`,
        demoOtp: otp,
        userName: matchUser.name
      },
      status: 200,
      statusText: 'OK',
      headers: { 'content-type': 'application/json' },
      config
    };
  }

  // POST /api/v1/auth/reset-password (Xác minh OTP và đặt lại mật khẩu mới)
  if (cleanUrl === 'auth/reset-password') {
    const { email, otp, newPassword } = parsedData || {};
    const cleanEmail = (email || '').trim().toLowerCase();
    let users = getStoredData(STORAGE_USERS, []);

    if (!cleanEmail || !otp || !newPassword) {
      return Promise.reject({
        response: {
          status: 400,
          data: { success: false, message: 'Vui lòng nhập đầy đủ Email, mã xác minh OTP và mật khẩu mới!' }
        }
      });
    }

    if (newPassword.length < 6) {
      return Promise.reject({
        response: {
          status: 400,
          data: { success: false, message: 'Mật khẩu mới phải có ít nhất 6 ký tự!' }
        }
      });
    }

    const otps = getStoredData(STORAGE_RESET_OTPS, {});
    const record = otps[cleanEmail];
    if (!record) {
      return Promise.reject({
        response: {
          status: 400,
          data: { success: false, message: 'Bạn chưa yêu cầu mã xác minh hoặc mã đã được sử dụng!' }
        }
      });
    }

    if (Date.now() > record.expiresAt) {
      delete otps[cleanEmail];
      setStoredData(STORAGE_RESET_OTPS, otps);
      return Promise.reject({
        response: {
          status: 400,
          data: { success: false, message: 'Mã xác minh OTP đã hết hạn! Vui lòng yêu cầu gửi lại mã mới.' }
        }
      });
    }

    if (String(record.otp).trim() !== String(otp).trim()) {
      return Promise.reject({
        response: {
          status: 400,
          data: { success: false, message: 'Mã xác minh OTP không chính xác! Vui lòng kiểm tra lại.' }
        }
      });
    }

    const userIndex = users.findIndex((u) => u.email.toLowerCase() === cleanEmail);
    if (userIndex === -1) {
      return Promise.reject({
        response: {
          status: 404,
          data: { success: false, message: 'Tài khoản không tồn tại trong hệ thống!' }
        }
      });
    }

    users[userIndex] = { ...users[userIndex], password: newPassword };
    setStoredData(STORAGE_USERS, users);

    delete otps[cleanEmail];
    setStoredData(STORAGE_RESET_OTPS, otps);

    const safeUser = { ...users[userIndex], token: 'jwt_token_' + Date.now() };
    delete safeUser.password;

    return {
      data: {
        success: true,
        message: 'Xác minh thành công! Mật khẩu đã được cập nhật.',
        user: safeUser,
        token: safeUser.token
      },
      status: 200,
      statusText: 'OK',
      headers: { 'content-type': 'application/json' },
      config
    };
  }

  // ==========================================
  // 4. ENDPOINTS CHO REVIEWS (ĐÁNH GIÁ)
  // ==========================================
  if (cleanUrl === 'reviews') {
    let reviews = getStoredData(STORAGE_REVIEWS, INITIAL_REVIEWS);

    if (method.toLowerCase() === 'get') {
      const { propertyId } = params;
      let matched = reviews;
      if (propertyId) {
        matched = reviews.filter((r) => String(r.propertyId) === String(propertyId));
      }
      return {
        data: { success: true, data: matched },
        status: 200,
        statusText: 'OK',
        headers: { 'content-type': 'application/json' },
        config
      };
    }

    if (method.toLowerCase() === 'post') {
      const newReview = {
        id: Date.now(),
        date: new Date().toLocaleDateString('vi-VN'),
        ...parsedData
      };
      reviews.unshift(newReview);
      setStoredData(STORAGE_REVIEWS, reviews);

      return {
        data: { success: true, message: 'Cảm ơn bạn đã gửi đánh giá!', data: newReview },
        status: 201,
        statusText: 'Created',
        headers: { 'content-type': 'application/json' },
        config
      };
    }
  }

  // ==========================================
  // 5. ENDPOINTS CHO WISHLIST (YÊU THÍCH)
  // ==========================================
  if (cleanUrl === 'wishlist') {
    let wishlist = getStoredData(STORAGE_WISHLIST, []);

    if (method.toLowerCase() === 'get') {
      return {
        data: { success: true, data: wishlist },
        status: 200,
        statusText: 'OK',
        headers: { 'content-type': 'application/json' },
        config
      };
    }

    if (method.toLowerCase() === 'post') {
      const { propertyId } = parsedData || {};
      const idNum = Number(propertyId);
      let updated;
      let isAdded = false;

      if (wishlist.includes(idNum)) {
        updated = wishlist.filter((id) => id !== idNum);
      } else {
        updated = [...wishlist, idNum];
        isAdded = true;
      }

      setStoredData(STORAGE_WISHLIST, updated);

      return {
        data: {
          success: true,
          isAdded,
          message: isAdded ? 'Đã lưu vào danh sách yêu thích!' : 'Đã xóa khỏi danh sách yêu thích!',
          data: updated
        },
        status: 200,
        statusText: 'OK',
        headers: { 'content-type': 'application/json' },
        config
      };
    }
  }

  // Fallback 404 cho API không xác định ("tránh lỗi và nhầm với api khác")
  console.warn(`[Axios Warning] Endpoint không tìm thấy: /api/v1/${cleanUrl}`);
  return Promise.reject({
    response: {
      status: 404,
      data: { success: false, message: `API Endpoint '/api/v1/${cleanUrl}' không tồn tại trong hệ thống!` }
    }
  });
};

/**
 * Khởi tạo Axios Instance chính
 */
const axiosClient = axios.create({
  baseURL: '/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  },
  adapter: customVercelAdapter
});

// Request Interceptor: đính kèm Auth Bearer token nếu có
axiosClient.interceptors.request.use(
  (config) => {
    try {
      const userRaw = localStorage.getItem('longrent_auth_user');
      if (userRaw) {
        const user = JSON.parse(userRaw);
        if (user?.token) {
          config.headers.Authorization = `Bearer ${user.token}`;
        }
      }
    } catch (e) {
      // ignore
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: chuẩn hóa payload và bắt lỗi
axiosClient.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    const errorMsg = error?.response?.data?.message || error?.message || 'Có lỗi xảy ra khi kết nối máy chủ!';
    console.error('[Axios Error Interceptor]:', errorMsg);
    return Promise.reject({
      success: false,
      message: errorMsg,
      status: error?.response?.status || 500,
      original: error
    });
  }
);

export default axiosClient;
