import React from 'react';
import MuiPagination from '@mui/material/Pagination';
import PaginationItem from '@mui/material/PaginationItem';
import { Layers } from 'lucide-react';

/**
 * Component Phân Trang kết hợp Material UI (MUI)
 * Đáp ứng trực tiếp yêu cầu đề bài: "MUI hoặc Phân Trang"
 */
const Pagination = ({
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  pageSize = 8,
  onPageChange,
  onPageSizeChange
}) => {
  if (totalItems === 0) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const handleMuiChange = (event, page) => {
    if (page !== currentPage && onPageChange) {
      onPageChange(page);
      // Smooth scroll to top of property grid
      const el = document.getElementById('property-list-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-4 sm:p-5 shadow-sm mt-10 flex flex-col md:flex-row items-center justify-between gap-4">
      {/* Thông tin số lượng & MUI Badge */}
      <div className="flex items-center space-x-3 text-sm text-gray-600">
        <span className="inline-flex items-center justify-center p-2 bg-blue-50 text-blue-600 rounded-lg">
          <Layers size={18} />
        </span>
        <div>
          <span className="font-semibold text-gray-800">
            Hiển thị {startItem} - {endItem}
          </span>{' '}
          trên tổng số <span className="font-bold text-blue-600">{totalItems}</span> căn nhà
        </div>
      </div>

      {/* Material-UI Pagination Controls */}
      <div className="flex items-center">
        <MuiPagination
          count={totalPages}
          page={currentPage}
          onChange={handleMuiChange}
          color="primary"
          shape="rounded"
          size="medium"
          showFirstButton
          showLastButton
          renderItem={(item) => (
            <PaginationItem
              {...item}
              sx={{
                fontWeight: 600,
                borderRadius: '10px',
                margin: '0 2px',
                '&.Mui-selected': {
                  backgroundColor: '#2563eb !important',
                  color: '#ffffff',
                  boxShadow: '0 4px 10px rgba(37, 99, 235, 0.3)',
                },
                '&:hover': {
                  backgroundColor: '#eff6ff',
                }
              }}
            />
          )}
        />
      </div>

      {/* Lựa chọn số lượng hiển thị mỗi trang */}
      {onPageSizeChange && (
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <label htmlFor="pageSizeSelect" className="text-xs font-medium uppercase tracking-wider text-gray-400">
            Mỗi trang:
          </label>
          <select
            id="pageSizeSelect"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-gray-50 hover:bg-gray-100 transition outline-none cursor-pointer focus:ring-2 focus:ring-blue-500"
          >
            <option value={4}>4 căn / trang</option>
            <option value={8}>8 căn / trang</option>
            <option value={12}>12 căn / trang</option>
            <option value={16}>16 căn / trang</option>
          </select>
        </div>
      )}
    </div>
  );
};

export default Pagination;
