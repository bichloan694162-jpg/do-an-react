import React from 'react';
import { Building2, ShieldCheck, Phone, Mail, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-950 text-slate-300 pt-16 pb-12 border-t border-slate-900 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold">
                <Building2 size={22} />
              </div>
              <span className="text-2xl font-black text-white tracking-tight">
                Long<span className="text-blue-500">Rent</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              Hệ thống công nghệ kết nối trực tiếp người thuê và chủ nhà cho các hợp đồng thuê nhà, căn hộ dài hạn từ 3 - 24 tháng. Loại bỏ hoàn toàn thủ tục rườm rà về ngày nhận / trả phòng.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="bg-slate-800/80 text-blue-400 text-xs px-3 py-1 rounded-full border border-slate-700 font-medium">
                React 19 + Tailwind CSS
              </span>
              <span className="bg-slate-800/80 text-blue-400 text-xs px-3 py-1 rounded-full border border-slate-700 font-medium">
                Material-UI (MUI) Phân Trang
              </span>
              <span className="bg-slate-800/80 text-blue-400 text-xs px-3 py-1 rounded-full border border-slate-700 font-medium">
                Axios API Service Layer
              </span>
              <span className="bg-slate-800/80 text-emerald-400 text-xs px-3 py-1 rounded-full border border-slate-700 font-medium">
                Vercel Cloud Hosting
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm uppercase tracking-wider">Hỗ trợ khách hàng</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li className="hover:text-white transition cursor-pointer">Quy trình ký hợp đồng thuê</li>
              <li className="hover:text-white transition cursor-pointer">Chính sách đặt cọc & bảo đảm</li>
              <li className="hover:text-white transition cursor-pointer">Mẫu hợp đồng thuê nhà điện tử</li>
              <li className="hover:text-white transition cursor-pointer">Hướng dẫn đăng tin cho chủ nhà</li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm uppercase tracking-wider">Liên hệ hỗ trợ</h4>
            <div className="space-y-2.5 text-sm text-slate-400">
              <div className="flex items-center space-x-2">
                <Phone size={15} className="text-blue-400 shrink-0" />
                <span>Hotline: 1900 8888 (24/7)</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail size={15} className="text-blue-400 shrink-0" />
                <span>support@longrent.vn</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin size={15} className="text-blue-400 shrink-0" />
                <span>Hà Nội & TP. Hồ Chí Minh, Việt Nam</span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div>
            &copy; {new Date().getFullYear()} LongRent Platform. Đồ án môn học React hoàn thiện chuẩn yêu cầu.
          </div>
          <div className="flex items-center space-x-4">
            <span className="flex items-center text-slate-400">
              <ShieldCheck size={14} className="mr-1 text-emerald-400" /> Hệ thống bảo mật 100%
            </span>
            <span>•</span>
            <span className="text-slate-400">Deploy ready on Vercel</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
