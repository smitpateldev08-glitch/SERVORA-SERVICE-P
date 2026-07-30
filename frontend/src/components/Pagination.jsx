export const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  return (
    <div className="flex justify-center gap-2 mt-6">
      <button 
        disabled={currentPage === 1} 
        onClick={() => onPageChange(currentPage - 1)}
        className="px-4 py-2 border rounded"
      >Prev</button>
      
      <span className="px-4 py-2">Page {currentPage} of {totalPages}</span>
      
      <button 
        disabled={currentPage === totalPages} 
        onClick={() => onPageChange(currentPage + 1)}
        className="px-4 py-2 border rounded"
      >Next</button>
    </div>
  );
};