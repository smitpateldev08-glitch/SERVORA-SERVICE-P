import React from 'react';

const FeaturedProviders = ({ professionals }) => {
  return (
    <section className="bg-white py-12">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="text-2xl font-bold text-center mb-8">Top Professionals</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {professionals.map((pro) => (
            <div key={pro._id} className="p-6 border rounded-2xl shadow-sm text-center">
              <img src={pro.avatar} alt={pro.name} className="w-20 h-20 rounded-full mx-auto mb-4" />
              <h3 className="font-bold text-lg">{pro.name}</h3>
              <p className="text-gray-500">{pro.specialty}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
export default FeaturedProviders;