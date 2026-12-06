import React, { useState } from 'react';
import { Clock, Copy, Check, Receipt } from 'lucide-react';
import maQrImg from './maqr.jpg';
import { BANK_ACCOUNT_INFO } from '../../../utils/paymentValidation';

const QrPaymentSection = ({
  amount,
  transferNote,
  transferRef,
  onTransferRefChange,
  hasConfirmedTransfer,
  onConfirmToggle
}) => {
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedNote, setCopiedNote] = useState(false);

  const dynamicVietQrUrl = `https://img.vietqr.io/image/MB-${BANK_ACCOUNT_INFO.accountNumber}-compact2.png?amount=${Number(amount || 0)}&addInfo=${encodeURIComponent(transferNote || 'THANHTOAN')}&accountName=${encodeURIComponent(BANK_ACCOUNT_INFO.accountName)}`;

  const handleCopyAccount = () => {
    navigator.clipboard.writeText(BANK_ACCOUNT_INFO.accountNumber);
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2000);
  };

  const handleCopyNote = () => {
    navigator.clipboard.writeText(transferNote);
    setCopiedNote(true);
    setTimeout(() => setCopiedNote(false), 2000);
  };

  return (
    <div className="space-y-3 text-center">
      {/* Payment Pending Status Pill */}
      <div className="inline-flex items-center space-x-1.5 bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold px-3 py-1 rounded-full">
        <Clock size={13} className="text-amber-600" />
        <span>Trạng thái: Chờ thanh toán qua chuyển khoản</span>
      </div>

      {/* QR Code Image (Bundled local asset with dynamic VietQR fallback) */}
      <div className="bg-white p-2 border-2 border-dashed border-rose-200 rounded-2xl inline-block shadow-md max-w-[210px] mx-auto overflow-hidden">
        <img
          src={maQrImg}
          alt={`QR MB - ${BANK_ACCOUNT_INFO.accountName}`}
          className="w-full h-auto rounded-xl object-contain mx-auto"
          onError={(e) => {
            if (e.target.src !== dynamicVietQrUrl) {
              e.target.src = dynamicVietQrUrl;
            }
          }}
        />
      </div>

      {/* Bank Info */}
      <div className="bg-rose-50/70 p-3 rounded-xl text-left text-xs space-y-1.5 border border-rose-200">
        <div className="flex justify-between items-center">
          <span className="text-gray-500">Chủ tài khoản:</span>
          <span className="font-bold text-rose-950">{BANK_ACCOUNT_INFO.accountName}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-500">Số tài khoản:</span>
          <div className="flex items-center space-x-1.5">
            <span className="font-bold text-rose-700 font-mono">{BANK_ACCOUNT_INFO.accountNumber}</span>
            <button
              type="button"
              onClick={handleCopyAccount}
              className="text-[10px] bg-rose-200/80 hover:bg-rose-300 text-rose-900 font-semibold px-1.5 py-0.5 rounded transition inline-flex items-center space-x-1"
            >
              {copiedAccount ? <Check size={10} /> : <Copy size={10} />}
              <span>{copiedAccount ? 'Đã chép' : 'Sao chép'}</span>
            </button>
          </div>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-500">Ngân hàng:</span>
          <span className="font-bold text-gray-800 text-right">{BANK_ACCOUNT_INFO.bankName}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-500">Số tiền cần chuyển:</span>
          <span className="font-bold text-rose-600 font-mono">
            {Number(amount || 0).toLocaleString('vi-VN')} ₫
          </span>
        </div>
        <div className="flex justify-between items-center border-t border-rose-100 pt-1.5">
          <span className="text-gray-500">Nội dung CK:</span>
          <div className="flex items-center space-x-1.5">
            <span className="font-semibold text-gray-700 font-mono">{transferNote}</span>
            <button
              type="button"
              onClick={handleCopyNote}
              className="text-[10px] bg-white hover:bg-rose-100 text-gray-700 border border-rose-200 font-semibold px-1.5 py-0.5 rounded transition"
            >
              {copiedNote ? 'Đã chép' : 'Chép'}
            </button>
          </div>
        </div>
      </div>

      {/* Required Transfer Verification */}
      <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-left space-y-2.5">
        <div>
          <label className="block text-[11px] font-bold uppercase text-gray-700 mb-1">
            Mã giao dịch chuyển khoản (Trên biên lai ngân hàng) *
          </label>
          <div className="relative">
            <Receipt size={15} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              type="text"
              placeholder="Ví dụ: FT2633612345"
              value={transferRef}
              onChange={(e) => onTransferRefChange(e.target.value.toUpperCase())}
              className="w-full pl-9 pr-3 py-2 bg-white border border-gray-300 rounded-lg text-xs font-mono font-bold uppercase outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <label className="flex items-start space-x-2 cursor-pointer select-none text-[11px] text-gray-700">
          <input
            type="checkbox"
            checked={hasConfirmedTransfer}
            onChange={(e) => onConfirmToggle(e.target.checked)}
            className="mt-0.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <span>
            Tôi xác nhận đã quét mã QR và chuyển khoản thành công đúng số tiền{' '}
            <strong className="text-rose-600">{Number(amount || 0).toLocaleString('vi-VN')} ₫</strong>.
          </span>
        </label>
      </div>
    </div>
  );
};

export default QrPaymentSection;
