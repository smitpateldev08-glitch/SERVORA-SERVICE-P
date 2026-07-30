import { motion, AnimatePresence } from 'framer-motion';

const ServiceModal = ({ isOpen, onClose, service }) => {
  // Agar service object nahi hai, toh error se bachne ke liye check
  if (!service) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay - Background dim karne ke liye */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          >
            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={(e) => e.stopPropagation()} // Click karne par modal band na ho
              className="bg-white p-6 rounded-lg max-w-lg w-full shadow-xl"
            >
              <h2 className="text-2xl font-bold">{service.name}</h2>
              <p className="mt-2 text-gray-700">{service.description}</p>
              <button
                onClick={onClose}
                className="mt-6 bg-red-500 hover:bg-red-600 transition-colors text-white px-4 py-2 rounded"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ServiceModal;