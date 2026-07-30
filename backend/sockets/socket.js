import {
  Server,
} from "socket.io";

import jwt from "jsonwebtoken";

import Chat from "../models/Chat.js";

import Booking from "../models/Booking.js";

let ioInstance =
  null;


// ======================================================
// SOCKET CONFIGURATION
// ======================================================

const socket = {

  // ====================================================
  // INITIALIZE SOCKET
  // ====================================================

  init: (
    httpServer
  ) => {

    const allowedOrigins = [

      process.env.FRONTEND_URL,

      "http://localhost:5173",

    ].filter(Boolean);


    ioInstance =
      new Server(
        httpServer,
        {

          cors: {

            origin:
              allowedOrigins,

            methods: [
              "GET",
              "POST",
              "PATCH",
            ],

            credentials:
              true,

          },

          pingTimeout:
            60000,

          pingInterval:
            25000,

          transports: [
            "websocket",
          ],

        }
      );


    // ==================================================
    // SOCKET AUTHENTICATION
    // ==================================================

    ioInstance.use(
      (
        socket,
        next
      ) => {

        try {

          const token =
            socket.handshake
              .auth
              ?.token;

          if (!token) {

            return next(
              new Error(
                "Authentication error: No token"
              )
            );

          }


          const decoded =
            jwt.verify(
              token,
              process.env.JWT_SECRET
            );


          socket.user =
            decoded;


          next();

        } catch (error) {

          console.error(
            "Socket Authentication Error:",
            error.message
          );

          next(
            new Error(
              "Authentication error: Invalid token"
            )
          );

        }

      }
    );


    // ==================================================
    // CONNECTION
    // ==================================================

    ioInstance.on(
      "connection",
      (
        socket
      ) => {

        console.log(

          `Socket Connected: ${socket.id} | User: ${socket.user.id}`

        );


        // ==============================================
        // JOIN USER ROOM
        // ==============================================

        socket.on(
          "join",
          async (
            data
          ) => {

            try {

              const {
                bookingId,
              } =
                data || {};


              // User ID token se lo
              const userId =
                socket.user.id;


              // User room
              socket.join(
                userId.toString()
              );


              // Admin room
              if (
                socket.user.role ===
                "admin"
              ) {

                socket.join(
                  "admin"
                );

              }


              // ========================================
              // BOOKING ROOM
              // ========================================

              if (
                bookingId
              ) {

                const booking =
                  await Booking.findById(
                    bookingId
                  );


                if (!booking) {

                  socket.emit(
                    "error",
                    {
                      message:
                        "Booking not found",
                    }
                  );

                  return;
                }


                const isCustomer =
                  booking.userId
                    ?.toString() ===
                  userId.toString();


                const isProvider =
                  booking.providerId
                    ?.toString() ===
                  userId.toString();


                const isAdmin =
                  socket.user.role ===
                  "admin";


                if (
                  !isCustomer &&
                  !isProvider &&
                  !isAdmin
                ) {

                  socket.emit(
                    "error",
                    {
                      message:
                        "You are not authorized to join this chat",
                    }
                  );

                  return;
                }


                socket.join(
                  bookingId.toString()
                );


                console.log(

                  `User ${userId} joined booking room ${bookingId}`

                );

              }

            } catch (error) {

              console.error(
                "Join Room Error:",
                error
              );

            }

          }
        );


        // ==============================================
        // TYPING
        // ==============================================

        socket.on(
          "typing",
          (
            data
          ) => {

            try {

              const {
                bookingId,
                isTyping,
              } =
                data || {};


              if (
                !bookingId
              ) {

                return;

              }


              socket
                .to(
                  bookingId.toString()
                )
                .emit(
                  "user_typing",
                  {

                    userId:
                      socket.user.id,

                    isTyping:
                      Boolean(
                        isTyping
                      ),

                  }
                );

            } catch (error) {

              console.error(
                "Typing Error:",
                error
              );

            }

          }
        );


        // ==============================================
        // SEND MESSAGE
        // ==============================================

        socket.on(
          "send_message",
          async (
            data
          ) => {

            try {

              const {
                bookingId,
                receiverId,
                message,
              } =
                data || {};


              // ----------------------------------------
              // Validate
              // ----------------------------------------

              if (
                !bookingId ||
                !message
              ) {

                return socket.emit(
                  "error",
                  {
                    message:
                      "Booking ID and message are required",
                  }
                );

              }


              // ----------------------------------------
              // Find Booking
              // ----------------------------------------

              const booking =
                await Booking.findById(
                  bookingId
                );


              if (!booking) {

                return socket.emit(
                  "error",
                  {
                    message:
                      "Booking not found",
                  }
                );

              }


              // ----------------------------------------
              // Authorization
              // ----------------------------------------

              const userId =
                socket.user.id;


              const isCustomer =
                booking.userId
                  ?.toString() ===
                userId.toString();


              const isProvider =
                booking.providerId
                  ?.toString() ===
                userId.toString();


              const isAdmin =
                socket.user.role ===
                "admin";


              if (
                !isCustomer &&
                !isProvider &&
                !isAdmin
              ) {

                return socket.emit(
                  "error",
                  {
                    message:
                      "You are not authorized to send message",
                  }
                );

              }


              // ----------------------------------------
              // Clean Message
              // ----------------------------------------

              const cleanMessage =
                String(
                  message
                ).trim();


              if (
                !cleanMessage
              ) {

                return socket.emit(
                  "error",
                  {
                    message:
                      "Message cannot be empty",
                  }
                );

              }


              if (
                cleanMessage.length >
                2000
              ) {

                return socket.emit(
                  "error",
                  {
                    message:
                      "Message cannot exceed 2000 characters",
                  }
                );

              }


              // ----------------------------------------
              // Save
              // ----------------------------------------

              const savedMessage =
                await Chat.create({

                  bookingId,

                  senderId:
                    userId,

                  receiverId:
                    receiverId ||
                    null,

                  sender:
                    socket.user.role ||
                    "user",

                  message:
                    cleanMessage,

                });


              // ----------------------------------------
              // Populate
              // ----------------------------------------

              await savedMessage.populate([

                {

                  path:
                    "senderId",

                  select:
                    "name email phone role",

                },

                {

                  path:
                    "receiverId",

                  select:
                    "name email phone role",

                },

              ]);


              // ----------------------------------------
              // Broadcast
              // ----------------------------------------

              ioInstance
                .to(
                  bookingId.toString()
                )
                .emit(
                  "receive_message",
                  savedMessage
                );


            } catch (error) {

              console.error(

                "Socket Message Error:",

                error

              );


              socket.emit(
                "error",
                {

                  message:
                    "Failed to send message",

                }
              );

            }

          }
        );


        // ==============================================
        // DISCONNECT
        // ==============================================

        socket.on(
          "disconnect",
          (
            reason
          ) => {

            console.log(

              `Socket Disconnected: ${socket.id} | Reason: ${reason}`

            );

          }
        );

      }
    );


    return ioInstance;

  },


  // ====================================================
  // GET IO
  // ====================================================

  getIO: () => {

    if (
      !ioInstance
    ) {

      throw new Error(
        "Socket.io not initialized!"
      );

    }

    return ioInstance;

  },


  // ====================================================
  // EMIT TO ROOM
  // ====================================================

  emitToRoom: (
    room,
    event,
    data
  ) => {

    if (
      ioInstance
    ) {

      ioInstance
        .to(
          room
        )
        .emit(
          event,
          data
        );

    }

  },

};


export default socket;