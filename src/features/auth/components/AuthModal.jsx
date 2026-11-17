import React, { useState } from 'react';
import { X, Mail, Lock, User, AlertCircle } from 'lucide-react';
import { authService } from '../../../services/apiServices';
import { useToast } from '../../../context/ToastContext';

const AuthModal = ({ isOpen, onClose, onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('renter'); // 'renter' | 'host'
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isLogin && !fullName.trim()) {
      setError('Vui lòng nhập họ và tên của bạn!');
      return;
    }

    if (password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự!');
      return;
    }

    try {
      setSubmitting(true);
      if (isLogin) {
        // Đăng nhập qua Axios API
        const res = await authService.login(email.trim(), password);
        if (res.success) {
          addToast(res.message || 'Đăng nhập thành công!', 'success');
          if (onLoginSuccess) {
            onLoginSuccess(res.user);
          }
          onClose();
        }
      } else {
        // Đăng ký qua Axios API
        const res = await authService.register({
          name: fullName.trim(),
          email: email.trim(),
          password: password,
          role: role
        });
        if (res.success) {
          addToast('Đăng ký tài khoản thành công! Đã tự động đăng nhập vào hệ thống.', 'success');
          if (onLoginSuccess) {
            onLoginSuccess(res.user);
          }
          onClose();
        }
      }
    } catch (err) {
      setError(err?.message || 'Có lỗi xảy ra khi xác thực tài khoản!');
    } finally {
      setSubmitting(false);
    }
  };

  const switchTab = (toLogin) => {
    setIsLogin(toLogin);
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Modal Top Header */}
        <div className="flex justify-between items-center p-5 border-b bg-gray-50/80">
          <div>
            <h3 className="font-extrabold text-gray-900 text-lg">
              {isLogin ? 'Đăng nhập tài khoản' : 'Đăng ký tài khoản mới'}
            </h3>
            <p className="text-xs text-gray-500">
              {isLogin ? 'Chào mừng bạn quay lại hệ thống LongRent' : 'Khởi tạo tài khoản chỉ trong 30 giây'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-full transition text-gray-400 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-gray-100 bg-gray-50/50 p-1.5 m-4 rounded-2xl">
          <button
            type="button"
            onClick={() => switchTab(true)}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
              isLogin ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            onClick={() => switchTab(false)}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
              !isLogin ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            Đăng ký tài khoản
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="px-6 pb-6 space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center space-x-2">
              <AlertCircle size={16} className="shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Full Name (Only on Register) */}
          {!isLogin && (
            <div>
              <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                Họ và tên của bạn *
              </label>
              <div className="relative">
                <User size={17} className="absolute left-3.5 top-3 text-gray-400" />
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Nguyễn Văn A"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          )}

          {/* Role selector on register */}
          {!isLogin && (
            <div>
              <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                Vai trò của bạn trong hệ thống
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('renter')}
                  className={`py-2 text-xs font-bold rounded-xl border transition ${
                    role === 'renter'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  👤 Người Thuê Nhà
                </button>
                <button
                  type="button"
                  onClick={() => setRole('host')}
                  className={`py-2 text-xs font-bold rounded-xl border transition ${
                    role === 'host'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  🏠 Chủ Nhà (Host)
                </button>
              </div>
            </div>
          )}

          {/* Email */}
          <div>
            <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
              Địa chỉ Email *
            </label>
            <div className="relative">
              <Mail size={17} className="absolute left-3.5 top-3 text-gray-400" />
              <input
                type="email"
                required
                placeholder="tenban@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
              Mật khẩu {isLogin ? '' : '(Ít nhất 6 ký tự)'} *
            </label>
            <div className="relative">
              <Lock size={17} className="absolute left-3.5 top-3 text-gray-400" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold rounded-xl text-xs uppercase tracking-wider transition shadow-md shadow-blue-500/20 active:scale-98 disabled:opacity-50"
          >
            {submitting ? 'Đang xử lý...' : isLogin ? 'Đăng Nhập Ngay' : 'Tạo Tài Khoản'}
          </button>

          {/* Footer toggle prompt */}
          <div className="text-center pt-2 text-xs text-gray-500">
            {isLogin ? (
              <p>
                Chưa có tài khoản?{' '}
                <button
                  type="button"
                  onClick={() => switchTab(false)}
                  className="font-bold text-blue-600 hover:underline"
                >
                  Đăng ký ngay
                </button>
              </p>
            ) : (
              <p>
                Đã có tài khoản?{' '}
                <button
                  type="button"
                  onClick={() => switchTab(true)}
                  className="font-bold text-blue-600 hover:underline"
                >
                  Đăng nhập
                </button>
              </p>
            )}
          </div>
        </form>

      </div>
    </div>
  );
};

export default AuthModal;
