/**
 * Shared bank account configuration and payment validation helpers
 * for QR Pay and Card payments.
 */

export const BANK_ACCOUNT_INFO = {
  accountName: 'NGUYEN THI THUY LINH',
  accountNumber: '03068733156789',
  bankName: 'MB (Ngân hàng Quân đội)'
};

export const formatCardNumber = (raw) => {
  const digits = String(raw || '').replace(/\D/g, '').slice(0, 16);
  return digits.match(/.{1,4}/g)?.join(' ') || digits;
};

export const formatCardExpiry = (raw) => {
  const digits = String(raw || '').replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
};

export const validateQrPayment = ({ transferRef, hasConfirmedTransfer }) => {
  const cleanedRef = String(transferRef || '').trim().toUpperCase();

  if (!cleanedRef) {
    return {
      valid: false,
      message: 'Chưa ghi nhận thanh toán! Vui lòng quét mã QR để chuyển khoản, sau đó nhập Mã giao dịch ngân hàng (tối thiểu 6 ký tự).'
    };
  }

  if (!/^[A-Z0-9]{6,30}$/.test(cleanedRef)) {
    return {
      valid: false,
      message: 'Mã giao dịch ngân hàng phải gồm 6–30 ký tự chữ hoặc số (không chứa khoảng trắng hay ký tự đặc biệt).'
    };
  }

  // Reject trivial dummy strings like 000000, 111111, AAAAAA
  if (/^(.)\1+$/.test(cleanedRef)) {
    return {
      valid: false,
      message: 'Mã giao dịch không hợp lệ! Vui lòng nhập đúng mã tham chiếu giao dịch từ ứng dụng ngân hàng.'
    };
  }

  if (!hasConfirmedTransfer) {
    return {
      valid: false,
      message: 'Vui lòng tích vào ô xác nhận bạn đã hoàn tất chuyển khoản trước khi tiếp tục.'
    };
  }

  return { valid: true, cleanedRef };
};

export const validateCardPayment = ({ cardNumber, cardName, expiry, cvv }) => {
  const digits = String(cardNumber || '').replace(/\s/g, '');
  if (!/^\d{16}$/.test(digits)) {
    return { valid: false, message: 'Vui lòng nhập đủ 16 chữ số thẻ thanh toán!' };
  }

  if (!String(cardName || '').trim() || String(cardName).trim().length < 3) {
    return { valid: false, message: 'Vui lòng nhập họ tên chủ thẻ không dấu!' };
  }

  const expiryMatch = /^(\d{2})\/(\d{2})$/.exec(String(expiry || '').trim());
  if (!expiryMatch) {
    return { valid: false, message: 'Hạn thẻ phải đúng định dạng MM/YY (ví dụ: 12/28)!' };
  }

  const month = Number(expiryMatch[1]);
  const year = 2000 + Number(expiryMatch[2]);
  if (month < 1 || month > 12) {
    return { valid: false, message: 'Tháng hết hạn thẻ không hợp lệ (chỉ từ 01 đến 12)!' };
  }

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return { valid: false, message: 'Thẻ thanh toán đã hết hạn sử dụng!' };
  }

  if (!/^\d{3}$/.test(String(cvv || '').trim())) {
    return { valid: false, message: 'Mã bảo mật CVV phải gồm đúng 3 chữ số!' };
  }

  return { valid: true };
};
