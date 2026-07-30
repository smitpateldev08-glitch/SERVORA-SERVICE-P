import Razorpay from "razorpay";
import crypto from "crypto";
import Booking from "../models/Booking.js";
import Payment from "../models/Payment.js";
import AppError from "../utils/appError.js";
import dotenv from "dotenv";

dotenv.config();

// ============================================
// RAZORPAY INSTANCE
// ============================================

const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// ============================================
// 1. CREATE RAZORPAY ORDER
// POST /api/payment/create-order
// ============================================

export const createOrder = async (req, res, next) => {
  try {
    const { bookingId } = req.body;

    // --------------------------------------------
    // Validate bookingId
    // --------------------------------------------

    if (!bookingId) {
      return next(
        new AppError("Booking ID is required", 400)
      );
    }

    // --------------------------------------------
    // Find Booking
    // --------------------------------------------

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return next(
        new AppError("Booking not found", 404)
      );
    }

    // --------------------------------------------
    // Check Booking Ownership
    // --------------------------------------------

    if (
      booking.userId.toString() !==
      req.user._id.toString()
    ) {
      return next(
        new AppError(
          "You are not authorized to pay for this booking",
          403
        )
      );
    }

    // --------------------------------------------
    // Check Payment Already Done
    // --------------------------------------------

    if (booking.paymentStatus === "paid") {
      return next(
        new AppError(
          "Payment already completed for this booking",
          400
        )
      );
    }

    // --------------------------------------------
    // Amount From Booking
    // Do NOT trust amount from frontend
    // --------------------------------------------

    const amount = Number(booking.amount);

    if (!amount || amount <= 0) {
      return next(
        new AppError(
          "Invalid booking amount",
          400
        )
      );
    }

    // --------------------------------------------
    // Create Razorpay Order
    // --------------------------------------------

    // Receipt length must be <= 40 characters (Fixed here)
    const shortBookingId = booking._id.toString().slice(-8);
    const options = {
      amount: Math.round(amount * 100),
      currency: "INR",
      receipt: `rcpt_${shortBookingId}_${Date.now()}`.substring(0, 40),
    };

    const order =
      await razorpayInstance.orders.create(options);

    // --------------------------------------------
    // Save Razorpay Order ID
    // --------------------------------------------

    booking.paymentOrderId = order.id;

    await booking.save();

    // --------------------------------------------
    // Response
    // --------------------------------------------

    return res.status(200).json({
      success: true,
      message: "Payment order created successfully",
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt,
      },
      bookingId: booking._id,
    });

  } catch (err) {
    console.error(
      "Create Order Error:",
      err
    );

    next(
      new AppError(
        "Failed to initiate payment",
        500
      )
    );
  }
};

// ============================================
// 2. VERIFY RAZORPAY PAYMENT
// POST /api/payment/verify
// ============================================

export const verifyPayment = async (
  req,
  res,
  next
) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      paymentMethod,
    } = req.body;

    // --------------------------------------------
    // Validate Razorpay Response
    // --------------------------------------------

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return next(
        new AppError(
          "Payment transaction details are missing",
          400
        )
      );
    }

    // --------------------------------------------
    // Find Booking
    // --------------------------------------------

    const booking =
      await Booking.findOne({
        paymentOrderId:
          razorpay_order_id,
      });

    if (!booking) {
      return next(
        new AppError(
          "Booking associated with this payment was not found",
          404
        )
      );
    }

    // --------------------------------------------
    // Verify User
    // --------------------------------------------

    if (
      booking.userId.toString() !==
      req.user._id.toString()
    ) {
      return next(
        new AppError(
          "You are not authorized to verify this payment",
          403
        )
      );
    }

    // --------------------------------------------
    // Generate Expected Signature
    // --------------------------------------------

    const sign =
      razorpay_order_id +
      "|" +
      razorpay_payment_id;

    const expectedSignature =
      crypto
        .createHmac(
          "sha256",
          process.env.RAZORPAY_KEY_SECRET
        )
        .update(sign)
        .digest("hex");

    // --------------------------------------------
    // Compare Signature
    // --------------------------------------------

    const isSignatureValid =
      expectedSignature ===
      razorpay_signature;

    // --------------------------------------------
    // Invalid Signature
    // --------------------------------------------

    if (!isSignatureValid) {
      return next(
        new AppError(
          "Payment integrity check failed",
          403
        )
      );
    }

    // --------------------------------------------
    // Check Existing Payment
    // --------------------------------------------

    const existingPayment =
      await Payment.findOne({
        orderId: razorpay_order_id,
      });

    if (
      existingPayment &&
      existingPayment.status === "captured"
    ) {
      return res.status(200).json({
        success: true,
        message:
          "Payment already verified successfully",
        booking,
        payment: existingPayment,
      });
    }

    // --------------------------------------------
    // Get Provider ID
    // --------------------------------------------

    const providerId =
      booking.providerId || null;

    // --------------------------------------------
    // Save Payment
    // --------------------------------------------

    const payment =
      await Payment.findOneAndUpdate(
        {
          orderId:
            razorpay_order_id,
        },
        {
          bookingId:
            booking._id,

          userId:
            booking.userId,

          providerId:
            providerId,

          amount:
            Number(booking.amount),

          orderId:
            razorpay_order_id,

          paymentId:
            razorpay_payment_id,

          paymentMethod:
            paymentMethod || undefined,

          status:
            "captured",

          signatureVerification: {
            isValid: true,
            timestamp: new Date(),
            error: null,
          },
        },
        {
          upsert: true,
          new: true,
          runValidators: true,
        }
      );

    // --------------------------------------------
    // Update Booking Payment Details
    // --------------------------------------------

    booking.paymentStatus = "paid";

    booking.transactionId =
      razorpay_payment_id;

    // --------------------------------------------
    // Important:
    // Don't blindly change completed booking
    // to confirmed.
    // --------------------------------------------

    if (
      booking.status !== "completed" &&
      booking.status !== "cancelled"
    ) {
      booking.status = "confirmed";
    }

    await booking.save();

    // --------------------------------------------
    // Response
    // --------------------------------------------

    return res.status(200).json({
      success: true,
      message:
        "Payment verified successfully",

      booking,

      payment,
    });

  } catch (err) {
    console.error(
      "Payment Verification Error:",
      err
    );

    next(
      new AppError(
        "Payment verification failed",
        500
      )
    );
  }
};

// ============================================
// 3. GET MY TRANSACTIONS
// GET /api/payment/my-transactions
// ============================================

export const getMyTransactions = async (
  req,
  res,
  next
) => {
  try {
    const transactions =
      await Payment.find({
        userId: req.user._id,
      })
        .populate(
          "bookingId",
          "startTime endTime status amount"
        )
        .populate(
          "providerId",
          "name email phone"
        )
        .sort({
          createdAt: -1,
        });

    return res.status(200).json({
      success: true,
      count: transactions.length,
      transactions,
    });

  } catch (err) {
    console.error(
      "Get Transactions Error:",
      err
    );

    next(
      new AppError(
        "Failed to fetch transactions",
        500
      )
    );
  }
};

// ============================================
// 4. RAZORPAY WEBHOOK
// POST /api/payment/webhook
// ============================================

export const razorpayWebhook = async (
  req,
  res
) => {
  try {
    const signature =
      req.headers[
        "x-razorpay-signature"
      ];

    const webhookSecret =
      process.env
        .RAZORPAY_WEBHOOK_SECRET;

    if (
      !signature ||
      !webhookSecret
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Webhook signature or secret missing",
        });
    }

    // --------------------------------------------
    // Verify Webhook Signature
    // --------------------------------------------

    const shasum =
      crypto.createHmac(
        "sha256",
        webhookSecret
      );

    shasum.update(
      JSON.stringify(req.body)
    );

    const digest =
      shasum.digest("hex");

    if (digest !== signature) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Invalid webhook signature",
        });
    }

    // --------------------------------------------
    // Get Event
    // --------------------------------------------

    const event =
      req.body.event;

    // ============================================
    // PAYMENT CAPTURED
    // ============================================

    if (
      event ===
      "payment.captured"
    ) {
      const paymentEntity =
        req.body.payload.payment.entity;

      const {
        order_id,
        id: payment_id,
        method,
        amount,
      } = paymentEntity;

      // ------------------------------------------
      // Find Booking
      // ------------------------------------------

      const booking =
        await Booking.findOne({
          paymentOrderId:
            order_id,
        });

      if (!booking) {
        return res.status(200).json({
          success: true,
          message:
            "Booking not found, webhook received",
        });
      }

      // ------------------------------------------
      // Update Payment
      // ------------------------------------------

      await Payment.findOneAndUpdate(
        {
          orderId:
            order_id,
        },
        {
          bookingId:
            booking._id,

          userId:
            booking.userId,

          providerId:
            booking.providerId || null,

          amount:
            amount / 100,

          orderId:
            order_id,

          paymentId:
            payment_id,

          paymentMethod:
            method,

          status:
            "captured",

          signatureVerification: {
            isValid: true,
            timestamp:
              new Date(),
            error: null,
          },
        },
        {
          upsert: true,
          new: true,
        }
      );

      // ------------------------------------------
      // Update Booking
      // ------------------------------------------

      booking.paymentStatus =
        "paid";

      booking.transactionId =
        payment_id;

      if (
        booking.status !==
          "completed" &&
        booking.status !==
          "cancelled"
      ) {
        booking.status =
          "confirmed";
      }

      await booking.save();
    }

    // ============================================
    // PAYMENT FAILED
    // ============================================

    if (
      event ===
      "payment.failed"
    ) {
      const paymentEntity =
        req.body.payload.payment.entity;

      const {
        order_id,
        id: payment_id,
        method,
      } = paymentEntity;

      const booking =
        await Booking.findOne({
          paymentOrderId:
            order_id,
        });

      if (booking) {
        await Payment.findOneAndUpdate(
          {
            orderId:
              order_id,
          },
          {
            bookingId:
              booking._id,

            userId:
              booking.userId,

            providerId:
              booking.providerId || null,

            orderId:
              order_id,

            paymentId:
              payment_id,

            paymentMethod:
              method,

            amount:
              booking.amount,

            status:
              "failed",

            signatureVerification: {
              isValid: true,
              timestamp:
                new Date(),
            },
          },
          {
            upsert: true,
            new: true,
          }
        );

        booking.paymentStatus =
          "pending";

        await booking.save();
      }
    }

    // --------------------------------------------
    // Success Response
    // --------------------------------------------

    return res.status(200).json({
      success: true,
      status: "ok",
    });

  } catch (err) {
    console.error(
      "Razorpay Webhook Error:",
      err
    );

    return res.status(500).json({
      success: false,
      message:
        "Webhook processing failed",
    });
  }
};