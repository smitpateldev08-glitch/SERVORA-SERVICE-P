import React from "react";

export default function Services({ setCategory }) {
  const services = [
    { name: "Salon", icon: "✂️" },
    { name: "AC Repair", icon: "❄️" },
    { name: "Cleaning", icon: "🧹" },
    { name: "Plumbing", icon: "🚰" },
    { name: "Electrician", icon: "⚡" },
    { name: "Painting", icon: "🎨" },
  ];

  return (
    <section className="py-16 px-6 max-w-6xl mx-auto">
      <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-8 text-center tracking-tight">
        Explore Services
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
        {services.map((service) => (
          <button
            key={service.name}
            onClick={() => setCategory(service.name)}
            className="flex flex-col items-center justify-center p-6 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl hover:shadow-xl hover:border-purple-500 transition-all duration-300 group cursor-pointer"
          >
            <span className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">{service.icon}</span>
            <span className="font-bold text-gray-700 dark:text-gray-200 text-sm">
              {service.name}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}