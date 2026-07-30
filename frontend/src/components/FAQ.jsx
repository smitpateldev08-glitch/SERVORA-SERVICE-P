import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const faqs = [
  {
    question: "Booking kaise kare?",
    answer: "Aap hamari website ya app par service select karke, apna date aur time choose karein aur 'Confirm Booking' par click karein."
  },
  {
    question: "Payment kab karna hota hai?",
    answer: "Service puri hone ke baad aap payment kar sakte hain. Hum cash aur online modes (UPI, Cards, Net Banking) dono accept karte hain."
  },
  {
    question: "Cancellation policy kya hai?",
    answer: "Aap service start hone se 2 ghante pehle tak free mein cancellation kar sakte hain. Uske baad cancellation charges lag sakte hain."
  },
  {
    question: "Kya aapke sabhi professionals verified hain?",
    answer: "Ji haan, hum apne har professional ka background check aur verification process pura karte hain taaki aapko safe aur reliable service mile."
  },
  {
    question: "Refund kaise milega?",
    answer: "Agar kisi karan se refund banta hai, toh woh 5-7 working days ke andar aapke original payment method mein credit kar diya jayega."
  }
];

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="py-20 bg-white dark:bg-[#0a0a0b] transition-colors duration-300">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Aapke mann mein koi sawal hai? Yahan jawab mil jayenge.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div 
              key={index} 
              className={`bg-gray-50 dark:bg-[#111113] border ${openIndex === index ? 'border-purple-500/50' : 'border-gray-100 dark:border-gray-800'} rounded-2xl overflow-hidden transition-all duration-300`}
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full flex justify-between items-center p-6 text-left focus:outline-none"
              >
                <span className={`font-semibold transition-colors ${openIndex === index ? 'text-purple-600 dark:text-purple-400' : 'text-gray-800 dark:text-white'}`}>
                  {faq.question}
                </span>
                {openIndex === index ? (
                  <ChevronUp className="w-5 h-5 text-purple-600" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                )}
              </button>
              
              {openIndex === index && (
                <div className="px-6 pb-6 text-gray-600 dark:text-gray-400 animate-in fade-in slide-in-from-top-2 duration-300">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;