  import mongoose from 'mongoose';

  const bookingSchema = new mongoose.Schema({
    // --- Relationship References ---
    userId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User', 
      required: true, 
      index: true 
    },
    providerId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User', // Yahan 'User' ref hona chahiye kyunki provider bhi User model ka hi part hai
    
      index: true 
    },
    serviceId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Service', 
      required: true, 
      index: true 
    },

    // --- Booking Timing (Optimized) ---
    startTime: { 
      type: Date, 
      required: [true, 'Start time is required'],
      index: true 
    },
    endTime: { 
      type: Date, 
      required: [true, 'End time is required']
    },

    // --- Booking Details ---
    address: {
      houseNo: { type: String, required: true },
      street: { type: String, required: true },
      landmark: String,
      city: { type: String, required: true, default: 'Ahmedabad' },
      pincode: { type: String, required: true }
    },
    phone: { type: String, required: true },
    instruction: { type: String, default: "" },

    // --- Workflow Status ---
    status: { 
      type: String, 
      enum: [
        'pending', 
        'confirmed', 
        'provider_dispatched', 
        'arrived', 
        'progress', 
        'completed', 
        'cancelled'
      ], 
      default: 'pending', 
      index: true 
    },

    // --- Financial & Security ---
    amount: { type: Number, required: true }, 
    paymentStatus: { 
      type: String, 
      enum: ['pending', 'paid', 'failed', 'refunded'], 
      default: 'pending' 
    },
    paymentOrderId: String,
    transactionId: { type: String, default: null },
    invoiceNumber: { type: String, default: null },

    // --- Security OTPs ---
    startOTP: { type: String }, 
    endOTP: { type: String }, 

    // --- Post-Completion Data ---
    completedAt: { type: Date },
    cancelReason: { type: String, default: null },
    providerRating: { type: Number, min: 1, max: 5 }
    
  }, { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  });

  // Compound Indexing: Provider ki availability check karne ke liye (startTime + status)
  bookingSchema.index({ providerId: 1, startTime: 1, status: 1 });

  const Booking = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);

  export default Booking;