import React from 'react';
import { CalendarDays, UserCheck, Sparkles, Search } from 'lucide-react';
import { motion } from 'framer-motion';

const steps = [
  {
    step: "01",
    title: "Search Service",
    desc: "Apni zaroorat ke hisaab se service search karein.",
    icon: <Search className="w-8 h-8 text-purple-500" />
  },
  {
    step: "02",
    title: "Book Service",
    desc: "Apni pasand ka time slot aur professional select karein.",
    icon: <CalendarDays className="w-8 h-8 text-purple-500" />
  },
  {
    step: "03",
    title: "Expert Assigned",
    desc: "Ek verified expert ko aapke kaam ke liye assign kiya jayega.",
    icon: <UserCheck className="w-8 h-8 text-purple-500" />
  },
  {
    step: "04",
    title: "Get Service",
    desc: "Aram se baithein, expert aakar kaam complete karega.",
    icon: <Sparkles className="w-8 h-8 text-purple-500" />
  }
];

const HowItWorks = () => {
  return (
    <section className="py-20 bg-white dark:bg-[#0a0a0b] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading Section */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            How it works
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
          </p>
        </div>
        
        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((item, index) => (
            <motion.div 
              key={index} 
              whileHover={{ y: -10 }}
              className="relative p-8 bg-gray-50 dark:bg-[#111113] border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm hover:shadow-purple-500/10 hover:shadow-2xl transition-all duration-300 group"
            >
              {/* Step Badge */}
              <div className="absolute -top-4 left-6 bg-purple-600 text-white w-10 h-10 flex items-center justify-center rounded-full font-bold text-sm shadow-lg shadow-purple-500/30">
                {item.step}
              </div>
              
              {/* Icon */}
              <div className="mb-6 mt-2 opacity-90 group-hover:opacity-100 transition-opacity">
                {item.icon}
              </div>
              
              {/* Text Content */}
              <h3 className="text-xl font-semibold mb-3 text-gray-900 dark:text-white">
                {item.title}
              </h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;