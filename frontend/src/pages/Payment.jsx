import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CreditCard, DollarSign, Loader2 } from 'lucide-react';
import API from '../services/api';

export default function Payment() {
  const { dispatch } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const bookingData = location.state;

  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [loading, setLoading] = useState(false);

  // -----------------------------------------
  // CHECK BOOKING DATA
  // -----------------------------------------

  useEffect(() => {
    if (!bookingData) {
      toast.error("Booking session expired. Please try again.");
      navigate("/checkout");
    }
  }, [bookingData, navigate]);

  // -----------------------------------------
  // GET BOOKING ID
  // -----------------------------------------

  const targetBookingId =
    bookingData?._id ||
    bookingData?.id;

  // -----------------------------------------
  // GET AMOUNT
  // -----------------------------------------

  const totalAmount =
    bookingData?.amount ||
    bookingData?.totalAmount ||
    0;

  // -----------------------------------------
  // LOAD RAZORPAY SCRIPT
  // -----------------------------------------

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {

      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script =
        document.createElement("script");

      script.src =
        "https://checkout.razorpay.com/v1/checkout.js";

      script.async = true;

      script.onload = () => {
        resolve(true);
      };

      script.onerror = () => {
        resolve(false);
      };

      document.body.appendChild(script);
    });
  };

  // -----------------------------------------
  // HANDLE PAYMENT
  // -----------------------------------------

  const handleProcessOrder = async () => {

    if (!targetBookingId) {
      toast.error("Booking ID missing!");
      return;
    }

    if (!totalAmount || totalAmount <= 0) {
      toast.error("Invalid booking amount!");
      return;
    }

    // ========================================
    // ONLINE PAYMENT
    // ========================================

    if (paymentMethod === "card") {

      setLoading(true);

      try {

        // STEP 1
        // LOAD RAZORPAY

        const isLoaded =
          await loadRazorpayScript();

        if (!isLoaded) {
          toast.error(
            "Razorpay SDK load failed"
          );

          setLoading(false);
          return;
        }

        // ------------------------------------
        // STEP 2
        // CREATE RAZORPAY ORDER
        // ------------------------------------

        const { data } =
          await API.post(
            "/payment/create-order",
            {
              bookingId:
                targetBookingId
            }
          );

        console.log(
          "Create Order Response:",
          data
        );

        // ------------------------------------
        // STEP 3
        // RAZORPAY CHECKOUT
        // ------------------------------------

        const options = {

          key:
            import.meta.env
              .VITE_RAZORPAY_KEY_ID,

          amount:
            data.order.amount,

          currency:
            data.order.currency,

          order_id:
            data.order.id,

          name:
            "SERVORA",

          description:
            "Service Booking Payment",

          handler:
            async function (
              response
            ) {

              console.log(
                "Razorpay Success Response:",
                response
              );

              try {

                // --------------------------------
                // STEP 4
                // VERIFY PAYMENT
                // --------------------------------

                const verifyResponse =
                  await API.post(
                    "/payment/verify",
                    {
                      razorpay_order_id:
                        response.razorpay_order_id,

                      razorpay_payment_id:
                        response.razorpay_payment_id,

                      razorpay_signature:
                        response.razorpay_signature,

                      paymentMethod:
                        "card"
                    }
                  );

                console.log(
                  "Verify Response:",
                  verifyResponse.data
                );

                toast.success(
                  "Payment Successful! ✅"
                );

                if (dispatch) {
                  dispatch({
                    type:
                      "CLEAR_CART"
                  });
                }

                navigate(
                  "/my-bookings"
                );

              } catch (error) {

                console.error(
                  "Payment Verification Error:",
                  error
                );

                toast.error(
                  error.response?.data?.message ||
                  "Payment verification failed"
                );

                setLoading(false);
              }
            },

          prefill: {
            name:
              bookingData?.userId?.name ||
              "",

            email:
              bookingData?.userId?.email ||
              "",

            contact:
              bookingData?.phone ||
              ""
          },

          theme: {
            color:
              "#6366F1"
          },

          modal: {

            ondismiss:
              function () {

                toast.error(
                  "Payment cancelled"
                );

                setLoading(false);
              }
          }
        };

        // ------------------------------------
        // OPEN RAZORPAY
        // ------------------------------------

        const razorpay =
          new window.Razorpay(
            options
          );

        razorpay.open();

      } catch (error) {

        console.error(
          "Create Order Error:",
          error
        );

        toast.error(
          error.response?.data?.message ||
          "Failed to initiate payment"
        );

        setLoading(false);
      }

      return;
    }

    // ========================================
    // COD
    // ========================================

    if (paymentMethod === "cod") {

      toast.error(
        "COD API abhi setup nahi hai"
      );

      return;
    }
  };

  // -----------------------------------------
  // PREVENT UI FLASH
  // -----------------------------------------

  if (!bookingData) {
    return null;
  }

  // -----------------------------------------
  // UI
  // -----------------------------------------

  return (
    <div className="max-w-md mx-auto my-10 p-6 bg-white rounded-2xl shadow-lg border">

      <h1 className="text-2xl font-bold mb-6 text-center">
        Select Payment Method
      </h1>

      <div className="space-y-4 mb-8">

        {/* COD */}

        <label
          className={`
            flex items-center
            p-4 border rounded-xl
            cursor-pointer
            transition-all
            ${
              paymentMethod === "cod"
                ? "border-indigo-600 bg-indigo-50"
                : ""
            }
          `}
        >

          <input
            type="radio"
            checked={
              paymentMethod === "cod"
            }
            onChange={() =>
              setPaymentMethod("cod")
            }
            className="mr-3"
            disabled={loading}
          />

          <DollarSign
            className="mr-2 text-indigo-600"
          />

          <div>

            <p className="font-semibold">
              Cash on Service
            </p>

            <p className="text-xs text-gray-500">
              Pay after work is done
            </p>

          </div>

        </label>

        {/* ONLINE */}

        <label
          className={`
            flex items-center
            p-4 border rounded-xl
            cursor-pointer
            transition-all
            ${
              paymentMethod === "card"
                ? "border-indigo-600 bg-indigo-50"
                : ""
            }
          `}
        >

          <input
            type="radio"
            checked={
              paymentMethod === "card"
            }
            onChange={() =>
              setPaymentMethod("card")
            }
            className="mr-3"
            disabled={loading}
          />

          <CreditCard
            className="mr-2 text-indigo-600"
          />

          <div>

            <p className="font-semibold">
              Online Payment
            </p>

            <p className="text-xs text-gray-500">
              UPI, Cards, NetBanking
            </p>

          </div>

        </label>

      </div>

      {/* TOTAL */}

      <div className="flex justify-between items-center mb-6 text-lg font-bold">

        <span>
          Total:
        </span>

        <span className="text-indigo-600">
          ₹{totalAmount}
        </span>

      </div>

      {/* BUTTON */}

      <button
        onClick={
          handleProcessOrder
        }
        disabled={loading}
        className="
          w-full py-3
          bg-indigo-600
          text-white
          rounded-xl
          font-bold
          flex
          justify-center
          items-center
        "
      >

        {loading ? (
          <Loader2
            className="animate-spin"
          />
        ) : (
          paymentMethod === "card"
            ? "Pay Now"
            : "Confirm Booking"
        )}

      </button>

    </div>
  );
}