import React from 'react';

const TeamCard = ({ name, role, img }) => {
  return (
    <div className="p-6 bg-gray-900 rounded-2xl border border-gray-800 hover:border-purple-500 shadow-md transition-all duration-300 text-center">
      <div className="w-24 h-24 mx-auto mb-4 rounded-full overflow-hidden border-2 border-purple-500 shadow-md">
        <img 
          src={img} 
          alt={name} 
          className="w-full h-full object-cover" 
        />
      </div>
      <h3 className="text-xl font-bold text-white">{name}</h3>
      <p className="text-purple-400 font-medium mt-1">{role}</p>
    </div>
  );
};

export default TeamCard;