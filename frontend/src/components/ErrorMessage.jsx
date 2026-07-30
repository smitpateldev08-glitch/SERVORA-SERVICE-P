const ErrorMessage = ({ message }) => {
  if (!message) return null;
  return (
    <div className="text-red-500 text-sm mt-2 mb-4 p-2 bg-red-50 rounded border border-red-200">
      {message}
    </div>
  );
};
export default ErrorMessage;