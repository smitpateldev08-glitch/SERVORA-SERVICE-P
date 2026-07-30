const LoadingButton = ({ isLoading, text, loadingText = "Processing..." }) => {
  return (
    <button
      disabled={isLoading}
      className={`w-full py-2 px-4 rounded text-white ${isLoading ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'}`}
    >
      {isLoading ? loadingText : text}
    </button>
  );
};
export default LoadingButton;