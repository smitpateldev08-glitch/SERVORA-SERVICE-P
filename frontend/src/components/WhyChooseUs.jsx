import React from "react";
import { motion } from "framer-motion";
import * as Icons from "lucide-react";

// Feature Data (Yeh aap alag file mein bhi rakh sakte hain)
const features = [
  {
    icon: "ShieldCheck",
    title: "Verified Professionals",
    description: "All our service providers are background-checked and highly trained experts.",
  },
  {
    icon: "Clock",
    title: "On-Time Service",
    description: "We value your time. Our experts reach your doorstep exactly at the chosen slot.",
  },
  {
    icon: "ShieldAlert",
    title: "Insurance Protected",
    description: "Get a worry-free experience with up to ₹10,000 insurance coverage against damages.",
  },
  {
    icon: "Award",
    title: "Transparent Pricing",
    description: "No hidden charges. Know the exact price before you book the service.",
  },
];

// Reusable Icon Renderer
const RenderIcon = ({ name, className }) => {
  const Icon = Icons[name];
  return Icon ? <Icon className={className} size={32} /> : null;
};

export default function WhyChooseUs() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="py-20 bg-gray-50 dark:bg-gray-900 transition-colors duration-300 px-6"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Heading */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Why Choose Servora?
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-4 text-base md:text-lg max-w-xl mx-auto">
            We ensure safety, quality, and complete transparency in every single home service.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((item, index) => (
            <motion.div
              key={index}
              whileHover={{ y: -10 }}
              className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-xl dark:hover:shadow-gray-900/20 transition-all duration-300 flex flex-col items-center text-center group"
            >
              {/* Icon Container */}
              <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center mb-6 text-purple-700 dark:text-purple-400 group-hover:bg-purple-700 dark:group-hover:bg-purple-600 group-hover:text-white transition-colors duration-300">
                <RenderIcon 
                  name={item.icon} 
                  className="transition-transform duration-300 group-hover:scale-110" 
                />
              </div>
              
              <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-3">
                {item.title}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}