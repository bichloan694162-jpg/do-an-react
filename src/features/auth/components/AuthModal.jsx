import React, { useState } from 'react';
import {
  X, Mail, Lock, User, AlertCircle, Eye, EyeOff,
  KeyRound, ShieldCheck, ArrowLeft, CheckCircle2, RefreshCw
} from 'lucide-react';
import { authService } from '../../../services/apiServices';
import { useToast } from '../../../context/ToastContext';

/**
 * Reusable password input with show/hide eye toggle
 */
const PasswordInput = ({
  label,
  value,
  onChange,
  show,
  onToggleShow,
  placeholder = '••••••••',
  required = true
}) => (
  <div>
    <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
      {label}
    </label>
    <div className="relative">
      <Lock size={17} className="absolute left-3.5 top-3 text-gray-400" />
      <input
        type={show ? 'text' : 'password'}
        required={required}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full pl-10 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-blue-500"
      />
      <button
        type="button"
        onClick={onToggleShow}
        aria-label={show ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu'}
        title={show ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu'}
        className="absolute right-3 top-2.5 p-0.5 text-gray-400 hover:text-blue-600 transition"
      >
        {show ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </div>
  </div>
);

const AuthModal = ({ isOpen, onClose, onLoginSuccess }) => {
  // 'login' | 'register' | 'forgot'
  const [mode, setMode] = useState('login');
  // Forgot password steps: 'email' | 'verify' | 'success'
  const [forgotStep, setForgotStep] = useState('email');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('renter'); // 'renter' | 'host'

  // Show/hide password states
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Forgot password states
  const [otp, setOtp] = useState('');
  const [demoOtp, setDemoOtp] = useState('');
  const [verifiedUserName, setVerifiedUserName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [recoveredUser, setRecoveredUser] = useState(null);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  if (!isOpen) return null;

  const resetForgotStates = () => {
    setForgotStep('email');
    setOtp('');
    setDemoOtp('');
    setVerifiedUserName('');
    setNewPassword('');
    setConfirmPassword('');
    setRecoveredUser(null);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  const handleModalClose = () => {
    setError('');
    setShowPassword(false);
    resetForgotStates();
    if (mode === 'forgot') {
      setMode('login');
    }
    onClose();
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setShowPassword(false);
    if (nextMode !== 'forgot') {
      resetForgotStates();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'register' && !fullName.trim()) {
      setError('Vui lòng nhập họ và tên của bạn!');
      return;
    }

    if (password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự!');
      return;
    }

    try {
      setSubmitting(true);
      if (mode === 'login') {
        const res = await authService.login(email.trim(), password);
        if (res.success) {
          addToast(res.message || 'Đăng nhập thành công!', 'success');
          if (onLoginSuccess) {
            onLoginSuccess(res.user);
          }
          handleModalClose();
        }
      } else {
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
          handleModalClose();
        }
      }
    } catch (err) {
      setError(err?.message || 'Có lỗi xảy ra khi xác thực tài khoản!');
    } finally {
      setSubmitting(false);
    }
  };

  // Bước 1 Quên mật khẩu: Kiểm tra email và gửi mã xác minh OTP
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Vui lòng nhập địa chỉ Email đã đăng ký!');
      return;
    }

    try {
      setSubmitting(true);
      const res = await authService.forgotPassword(email.trim());
      if (res.success) {
        setDemoOtp(res.demoOtp || '');
        setVerifiedUserName(res.userName || '');
        setForgotStep('verify');
        addToast(res.message || 'Đã gửi mã xác minh OTP!', 'info');
      }
    } catch (err) {
      setError(err?.message || 'Không thể gửi mã xác minh cho Email này!');
    } finally {
      setSubmitting(false);
    }
  };

  // Bước 2 Quên mật khẩu: Xác minh OTP và đặt lại mật khẩu mới
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');

    if (!otp.trim()) {
      setError('Vui lòng nhập mã xác minh OTP!');
      return;
    }

    if (newPassword.length < 6) {
      setError('Mật khẩu mới phải có ít nhất 6 ký tự!');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Xác nhận mật khẩu mới không khớp!');
      return;
    }

    try {
      setSubmitting(true);
      const res = await authService.resetPassword({
        email: email.trim(),
        otp: otp.trim(),
        newPassword
      });
      if (res.success) {
        setRecoveredUser(res.user);
        setPassword(newPassword);
        setForgotStep('success');
        addToast('Xác minh thành công! Mật khẩu của bạn đã được cập nhật.', 'success');
      }
    } catch (err) {
      setError(err?.message || 'Mã xác minh không hợp lệ hoặc đã hết hạn!');
    } finally {
      setSubmitting(false);
    }
  };

  // Đăng nhập ngay sau khi đặt lại mật khẩu thành công
  const handleAutoLoginAfterReset = () => {
    if (recoveredUser && onLoginSuccess) {
      onLoginSuccess(recoveredUser);
      addToast(`Chào mừng ${recoveredUser.name} đã đăng nhập lại thành công!`, 'success');
      handleModalClose();
    } else {
      switchMode('login');
    }
  };

  const getHeaderInfo = () => {
    if (mode === 'forgot') {
      return {
        title: 'Khôi phục mật khẩu',
        subtitle:
          forgotStep === 'email'
            ? 'Nhập Email để nhận mã xác minh danh tính'
            : forgotStep === 'verify'
            ? 'Xác minh mã OTP và tạo mật khẩu mới'
            : 'Xác minh hoàn tất, sẵn sàng đăng nhập lại'
      };
    }
    return {
      title: mode === 'login' ? 'Đăng nhập tài khoản' : 'Đăng ký tài khoản mới',
      subtitle:
        mode === 'login'
          ? 'Chào mừng bạn quay lại hệ thống LongRent'
          : 'Khởi tạo tài khoản chỉ trong 30 giây'
    };
  };

  const headerInfo = getHeaderInfo();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Modal Top Header */}
        <div className="flex justify-between items-center p-5 border-b bg-gray-50/80">
          <div>
            <h3 className="font-extrabold text-gray-900 text-lg">
              {headerInfo.title}
            </h3>
            <p className="text-xs text-gray-500">
              {headerInfo.subtitle}
            </p>
          </div>
          <button
            onClick={handleModalClose}
            className="p-2 hover:bg-gray-200 rounded-full transition text-gray-400 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tab Switcher (Only in Login / Register) */}
        {mode !== 'forgot' && (
          <div className="flex border-b border-gray-100 bg-gray-50/50 p-1.5 m-4 rounded-2xl">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
                mode === 'login' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
                mode === 'register' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              Đăng ký tài khoản
            </button>
          </div>
        )}

        {/* VIEW 1 & 2: LOGIN / REGISTER */}
        {mode !== 'forgot' && (
          <form onSubmit={handleSubmit} className="px-6 pb-6 space-y-4">
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center space-x-2">
                <AlertCircle size={16} className="shrink-0 text-rose-500" />
                <span>{error}</span>
              </div>
            )}

            {/* Full Name (Only on Register) */}
            {mode === 'register' && (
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
            {mode === 'register' && (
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

            {/* Password with Show/Hide toggle */}
            <div>
              <PasswordInput
                label={`Mật khẩu ${mode === 'login' ? '' : '(Ít nhất 6 ký tự)'} *`}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                show={showPassword}
                onToggleShow={() => setShowPassword((prev) => !prev)}
              />
              {mode === 'login' && (
                <div className="flex justify-end mt-1.5">
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline flex items-center space-x-1"
                  >
                    <KeyRound size={12} />
                    <span>Quên mật khẩu? Xác minh để đăng nhập lại</span>
                  </button>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold rounded-xl text-xs uppercase tracking-wider transition shadow-md shadow-blue-500/20 active:scale-98 disabled:opacity-50"
            >
              {submitting ? 'Đang xử lý...' : mode === 'login' ? 'Đăng Nhập Ngay' : 'Tạo Tài Khoản'}
            </button>

            {/* Footer toggle prompt */}
            <div className="text-center pt-2 text-xs text-gray-500">
              {mode === 'login' ? (
                <p>
                  Chưa có tài khoản?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('register')}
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
                    onClick={() => switchMode('login')}
                    className="font-bold text-blue-600 hover:underline"
                  >
                    Đăng nhập
                  </button>
                </p>
              )}
            </div>
          </form>
        )}

        {/* VIEW 3: FORGOT PASSWORD & VERIFICATION */}
        {mode === 'forgot' && (
          <div className="p-6 space-y-4">
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center space-x-2">
                <AlertCircle size={16} className="shrink-0 text-rose-500" />
                <span>{error}</span>
              </div>
            )}

            {/* Step 1: Enter Email */}
            {forgotStep === 'email' && (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-3.5 text-xs text-blue-900 leading-relaxed flex items-start space-x-2.5">
                  <ShieldCheck size={18} className="text-blue-600 shrink-0 mt-0.5" />
                  <span>
                    Nhập địa chỉ Email tài khoản của bạn. Hệ thống sẽ cấp mã xác minh OTP 6 chữ số để bạn đặt lại mật khẩu và đăng nhập lại.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                    Email đã đăng ký *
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

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold rounded-xl text-xs uppercase tracking-wider transition shadow-md shadow-blue-500/20 active:scale-98 disabled:opacity-50"
                >
                  {submitting ? 'Đang gửi mã xác minh...' : 'Gửi mã xác minh OTP'}
                </button>

                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="w-full py-2 text-xs font-semibold text-gray-500 hover:text-gray-800 flex items-center justify-center space-x-1"
                >
                  <ArrowLeft size={14} />
                  <span>Quay lại đăng nhập</span>
                </button>
              </form>
            )}

            {/* Step 2: Verify OTP & Set New Password */}
            {forgotStep === 'verify' && (
              <form onSubmit={handleResetPassword} className="space-y-4">
                {demoOtp && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 text-xs text-emerald-900 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold flex items-center">
                        <ShieldCheck size={15} className="text-emerald-600 mr-1.5" />
                        Mã xác minh cho {verifiedUserName || email}:
                      </span>
                      <button
                        type="button"
                        onClick={() => setOtp(demoOtp)}
                        className="text-[11px] font-bold text-blue-600 hover:underline"
                      >
                        Điền nhanh mã
                      </button>
                    </div>
                    <p className="font-mono text-lg font-black tracking-widest text-emerald-700">
                      {demoOtp}
                    </p>
                    <p className="text-[11px] text-emerald-700">
                      (Mã xác minh mô phỏng gửi về Email, có hiệu lực trong 5 phút)
                    </p>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold uppercase text-gray-700">
                      Mã xác minh OTP (6 số) *
                    </label>
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={submitting}
                      className="text-[11px] font-semibold text-blue-600 hover:underline flex items-center space-x-1"
                    >
                      <RefreshCw size={11} />
                      <span>Gửi lại mã</span>
                    </button>
                  </div>
                  <div className="relative">
                    <KeyRound size={17} className="absolute left-3.5 top-3 text-gray-400" />
                    <input
                      type="text"
                      required
                      maxLength={6}
                      placeholder="Nhập 6 chữ số OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-mono font-bold tracking-widest outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <PasswordInput
                  label="Mật khẩu mới (Ít nhất 6 ký tự) *"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  show={showNewPassword}
                  onToggleShow={() => setShowNewPassword((prev) => !prev)}
                  placeholder="Nhập mật khẩu mới"
                />

                <PasswordInput
                  label="Xác nhận mật khẩu mới *"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  show={showConfirmPassword}
                  onToggleShow={() => setShowConfirmPassword((prev) => !prev)}
                  placeholder="Nhập lại mật khẩu mới"
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold rounded-xl text-xs uppercase tracking-wider transition shadow-md shadow-blue-500/20 active:scale-98 disabled:opacity-50"
                >
                  {submitting ? 'Đang xác minh...' : 'Xác minh & Đặt lại mật khẩu'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setForgotStep('email');
                  }}
                  className="w-full py-2 text-xs font-semibold text-gray-500 hover:text-gray-800 flex items-center justify-center space-x-1"
                >
                  <ArrowLeft size={14} />
                  <span>Đổi Email khác</span>
                </button>
              </form>
            )}

            {/* Step 3: Success & Re-login */}
            {forgotStep === 'success' && (
              <div className="text-center py-4 space-y-4">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 size={36} />
                </div>
                <div>
                  <h4 className="text-lg font-extrabold text-gray-900">
                    Xác minh & Đổi mật khẩu thành công!
                  </h4>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Mật khẩu mới cho tài khoản <strong>{email}</strong> đã được cập nhật.
                    Bạn có thể đăng nhập lại ngay bây giờ.
                  </p>
                </div>

                <div className="space-y-2 pt-2">
                  <button
                    type="button"
                    onClick={handleAutoLoginAfterReset}
                    className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold rounded-xl text-xs uppercase tracking-wider transition shadow-md shadow-blue-500/20"
                  >
                    Đăng nhập ngay vào tài khoản
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="w-full py-2.5 text-xs font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition"
                  >
                    Quay lại màn hình đăng nhập để tự nhập mật khẩu
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default AuthModal;
