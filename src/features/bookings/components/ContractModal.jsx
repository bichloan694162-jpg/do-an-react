import React from 'react';
import { X, Printer, ShieldCheck } from 'lucide-react';

const ContractModal = ({ isOpen, onClose, contract }) => {
  if (!isOpen || !contract) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl overflow-hidden animate-in fade-in zoom-in duration-200 my-8">
        
        {/* Modal Top Bar */}
        <div className="flex justify-between items-center px-6 py-4 border-b bg-gray-50 print:hidden">
          <div className="flex items-center space-x-2">
            <ShieldCheck size={20} className="text-emerald-600" />
            <h3 className="font-bold text-gray-800 text-base">
              Bản điện tử Hợp Đồng Thuê Nhà #{contract.contractNumber || `HD-${contract.id?.toString().slice(-6)}`}
            </h3>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition shadow-sm"
            >
              <Printer size={15} />
              <span>In hợp đồng</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-200 rounded-full transition text-gray-500"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Printable Contract Document */}
        <div className="p-8 sm:p-12 space-y-6 text-gray-800 text-sm max-h-[80vh] overflow-y-auto bg-white font-serif">
          
          {/* Header Quốc hiệu */}
          <div className="text-center space-y-1 pb-4 border-b border-gray-300">
            <h4 className="font-bold uppercase tracking-wider text-sm">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</h4>
            <p className="text-xs font-semibold italic">Độc lập - Tự do - Hạnh phúc</p>
            <div className="pt-3">
              <h2 className="text-xl sm:text-2xl font-black uppercase text-gray-900 tracking-wide font-sans">
                HỢP ĐỒNG THUÊ NHÀ Ở DÀI HẠN
              </h2>
              <p className="text-xs text-gray-500 font-sans mt-0.5">
                Mã hợp đồng điện tử: <span className="font-mono font-bold text-blue-600">{contract.contractNumber || `HD-${contract.id}`}</span>
              </p>
            </div>
          </div>

          {/* Căn cứ pháp lý */}
          <p className="text-xs italic text-gray-600">
            - Căn cứ Bộ luật Dân sự số 91/2015/QH13 của Quốc hội nước Cộng hòa xã hội chủ nghĩa Việt Nam;<br />
            - Căn cứ Luật Nhà ở số 65/2014/QH13 và các quy định pháp luật liên quan;<br />
            - Dựa trên sự tự nguyện và thỏa thuận bình đẳng giữa hai bên.
          </p>

          {/* BÊN A & BÊN B */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-gray-50 p-4 rounded-xl border border-gray-200 font-sans text-xs">
            {/* Bên Cho Thuê */}
            <div className="space-y-1">
              <h5 className="font-bold text-blue-900 uppercase">BÊN CHO THUÊ (BÊN A):</h5>
              <p><span className="text-gray-500">Họ và tên:</span> <strong>{contract.hostName || 'Chủ nhà chính chủ'}</strong></p>
              <p><span className="text-gray-500">Số điện thoại:</span> <strong>{contract.hostPhone || '0988 123 456'}</strong></p>
              <p><span className="text-gray-500">Tình trạng:</span> Đã xác minh quyền sở hữu / ủy quyền hợp pháp</p>
            </div>

            {/* Bên Thuê */}
            <div className="space-y-1">
              <h5 className="font-bold text-blue-900 uppercase">BÊN THUÊ NHÀ (BÊN B):</h5>
              <p><span className="text-gray-500">Họ và tên:</span> <strong>{contract.customerName || 'Người thuê'}</strong></p>
              <p><span className="text-gray-500">Số điện thoại:</span> <strong>{contract.customerPhone || '0912 345 678'}</strong></p>
              <p><span className="text-gray-500">Số lượng người lưu trú:</span> {contract.guests || 1} người</p>
            </div>
          </div>

          {/* ĐIỀU KHOẢN HỢP ĐỒNG */}
          <div className="space-y-4 font-sans text-xs">
            <div>
              <h5 className="font-bold text-gray-900 uppercase mb-1">ĐIỀU 1: ĐỐI TƯỢNG HỢP ĐỒNG</h5>
              <p className="text-gray-700 leading-relaxed">
                Bên A đồng ý cho Bên B thuê căn nhà/căn hộ: <strong>{contract.propertyTitle}</strong> tại địa chỉ: <strong>{contract.propertyLocation}</strong> để sử dụng vào mục đích ở sinh hoạt dài hạn.
              </p>
            </div>

            <div>
              <h5 className="font-bold text-gray-900 uppercase mb-1">ĐIỀU 2: THỜI HẠN THUÊ VÀ BÀN GIAO</h5>
              <p className="text-gray-700 leading-relaxed">
                - Thời hạn thuê: <strong>{contract.rentalDuration || `${contract.rentalMonths} tháng`}</strong> bắt đầu từ ngày ký kết hợp đồng.<br />
                - Phương thức bàn giao: {contract.moveInOption || 'Bàn giao trực tiếp chìa khóa và thẻ từ'}.<br />
                - Hợp đồng thuê dài hạn không áp dụng giờ check-in / check-out ngắn hạn.
              </p>
            </div>

            <div>
              <h5 className="font-bold text-gray-900 uppercase mb-1">ĐIỀU 3: GIÁ THUÊ VÀ PHƯƠNG THỨC THANH TOÁN</h5>
              <p className="text-gray-700 leading-relaxed">
                - Giá thuê: <strong>{(contract.monthlyPrice || 0).toLocaleString('vi-VN')} ₫ / tháng</strong> (Cố định trong suốt thời hạn thuê).<br />
                - Tiền cọc bảo đảm: <strong>{(contract.depositAmount || contract.monthlyPrice || 0).toLocaleString('vi-VN')} ₫</strong> (Sẽ hoàn trả khi thanh lý hợp đồng).<br />
                - Phương thức thanh toán: {contract.paymentMethod || 'Chuyển khoản trực tuyến'}.<br />
                - Tình trạng: <span className="text-emerald-700 font-bold">{contract.paymentStatus || 'Đã hoàn tất thanh toán'}</span> (Mã giao dịch: {contract.transactionId || 'TXN-SUCCESS'}).
              </p>
            </div>

            <div>
              <h5 className="font-bold text-gray-900 uppercase mb-1">ĐIỀU 4: CAM KẾT CHUNG VÀ HIỆU LỰC</h5>
              <p className="text-gray-700 leading-relaxed">
                Hai bên cam kết thực hiện đúng các điều khoản đã thỏa thuận. Mọi tranh chấp nếu có sẽ được thương lượng giải quyết trên tinh thần hòa giải và tôn trọng pháp luật Việt Nam. Hợp đồng có giá trị pháp lý kể từ ngày được xác nhận qua hệ thống LongRent.
              </p>
            </div>
          </div>

          {/* CHỮ KÝ ĐIỆN TỬ */}
          <div className="grid grid-cols-2 pt-6 border-t border-gray-200 text-center font-sans text-xs">
            <div className="space-y-12">
              <div>
                <p className="font-bold uppercase text-gray-900">ĐẠI DIỆN BÊN CHO THUÊ</p>
                <p className="text-gray-400 italic">(Ký và ghi rõ họ tên)</p>
              </div>
              <div className="font-bold text-blue-700 text-sm font-serif italic">
                {contract.hostName || 'Chủ nhà'}
                <div className="text-[10px] text-emerald-600 font-sans not-italic font-semibold">
                  ✓ Đã ký số xác thực
                </div>
              </div>
            </div>

            <div className="space-y-12">
              <div>
                <p className="font-bold uppercase text-gray-900">ĐẠI DIỆN BÊN THUÊ NHÀ</p>
                <p className="text-gray-400 italic">(Ký và ghi rõ họ tên)</p>
              </div>
              <div className="font-bold text-blue-700 text-sm font-serif italic">
                {contract.customerName || 'Người thuê'}
                <div className="text-[10px] text-emerald-600 font-sans not-italic font-semibold">
                  ✓ Đã ký số điện tử
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Modal Bottom Actions */}
        <div className="px-6 py-4 bg-gray-50 border-t flex justify-between items-center print:hidden">
          <span className="text-xs text-gray-500">
            Chứng thư số định danh bởi LongRent Platform
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs font-bold rounded-xl transition"
          >
            Đóng
          </button>
        </div>

      </div>
    </div>
  );
};

export default ContractModal;
