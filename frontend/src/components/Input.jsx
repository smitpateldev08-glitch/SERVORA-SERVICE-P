import React from 'react';

const Input = ({ label, register, name, error, type = "text", placeholder }) => {
  return (
    <div className="mb-4">
      {label && <label className="block text-sm font-medium mb-1">{label}</label>}
      <input
        {...register(name)}
        type={type}
        placeholder={placeholder}
        className={`w-full p-2 border rounded-md ${error ? "border-red-500" : "border-gray-300"}`}
      />
      {error && <p className="text-red-500 text-xs mt-1">{error.message}</p>}
    </div>
  );
};

export default Input;