import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import User from "../models/User.js";
import Service from "../models/Service.js";
import socket from "../sockets/socket.js";
import Provider from "../models/provider.js";
import AppError from "../utils/appError.js";
import bcrypt from "bcryptjs";
import { updateBalance } from "../controllers/walletController.js";

// ======================================================
// HELPERS
// ======================================================

// Generate 4 digit OTP
const generateOTP = () => {
    return Math.floor(1000 + Math.random() * 9000).toString();
};

// Check valid MongoDB ObjectId
const isValidObjectId = (id) => {
    return mongoose.Types.ObjectId.isValid(id);
};

// Socket real-time update
const emitUpdate = (io, room, event, data) => {
    if (io && room) {
        io.to(room).emit(event, data);
    }
};

// Send booking update to admin, customer and provider
const emitBookingUpdate = (booking) => {
    try {
        const io = socket.getIO();

        // Admin
        emitUpdate(
            io,
            "admin",
            "bookingUpdated",
            {
                booking
            }
        );

        // Customer
        if (booking.userId) {
            emitUpdate(
                io,
                booking.userId.toString(),
                "bookingUpdated",
                {
                    booking
                }
            );
        }

        // Provider
        if (booking.providerId) {
            emitUpdate(
                io,
                booking.providerId.toString(),
                "bookingUpdated",
                {
                    booking
                }
            );
        }

    } catch (error) {
        console.log(
            "Socket update error:",
            error.message
        );
    }
};

// Check provider overlapping booking
const hasProviderConflict = async (
    providerId,
    startTime,
    endTime,
    excludeBookingId = null
) => {

    const query = {
        providerId,

        status: {
            $nin: [
                "cancelled",
                "completed"
            ]
        },

        startTime: {
            $lt: endTime
        },

        endTime: {
            $gt: startTime
        }
    };

    if (excludeBookingId) {
        query._id = {
            $ne: excludeBookingId
        };
    }

    const existingBooking =
        await Booking.findOne(query);

    return !!existingBooking;
};

// ======================================================
// 1. CREATE BOOKING
// POST /api/bookings
// ======================================================

export const createBooking = async (
    req,
    res,
    next
) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {

        const {
            serviceId,
            startTime,
            endTime,
            address,
            amount,
            phone,
            instruction
        } = req.body;

        // ----------------------------------------------
        // Validate required fields
        // ----------------------------------------------

        if (
            !serviceId ||
            !startTime ||
            !endTime ||
            !address?.houseNo ||
            !address?.street ||
            !address?.city ||
            !address?.pincode ||
            !phone ||
            amount === undefined
        ) {
            await session.abortTransaction();
            session.endSession();
            return next(
                new AppError(
                    "Required booking details are missing",
                    400
                )
            );
        }

        // ----------------------------------------------
        // Validate service ID
        // ----------------------------------------------

        if (
            !isValidObjectId(serviceId)
        ) {
            await session.abortTransaction();
            session.endSession();
            return next(
                new AppError(
                    "Invalid service ID",
                    400
                )
            );
        }

        // ----------------------------------------------
        // Validate dates
        // ----------------------------------------------

        const bookingStartTime =
            new Date(startTime);

        const bookingEndTime =
            new Date(endTime);

        if (
            isNaN(
                bookingStartTime.getTime()
            ) ||
            isNaN(
                bookingEndTime.getTime()
            )
        ) {
            await session.abortTransaction();
            session.endSession();
            return next(
                new AppError(
                    "Invalid startTime or endTime",
                    400
                )
            );
        }

        if (
            bookingEndTime <=
            bookingStartTime
        ) {
            await session.abortTransaction();
            session.endSession();
            return next(
                new AppError(
                    "endTime must be greater than startTime",
                    400
                )
            );
        }

        // ----------------------------------------------
        // Find service
        // ----------------------------------------------

        const service =
            await Service.findById(
                serviceId
            ).session(session);

        if (!service) {
            await session.abortTransaction();
            session.endSession();
            return next(
                new AppError(
                    "Service not found",
                    404
                )
            );
        }

        // ----------------------------------------------
        // Provider assignment
        // ----------------------------------------------

        let assignedProvider = null;

        // ----------------------------------------------
        // 1. Try service provider
        // ----------------------------------------------

        if (
            service.providerId &&
            isValidObjectId(
                service.providerId
            )
        ) {

            const provider =
                await Provider.findOne({

                    _id:
                        service.providerId,

                    isVerified:
                        true

                }).session(session);

            if (provider) {

                const hasConflict =
                    await hasProviderConflict(

                        provider._id,

                        bookingStartTime,

                        bookingEndTime

                    );

                if (!hasConflict) {

                    assignedProvider =
                        provider;
                }
            }
        }

        // ----------------------------------------------
        // 2. Fallback provider search
        // Uses Provider model and direct provider.skills
        // ----------------------------------------------

        if (!assignedProvider) {
            const providers = await Provider.find({
                isVerified: true,
                skills: {
                    $exists: true,
                    $ne: []
                }
            }).session(session);

            const serviceName =
                String(
                    service.name || ""
                )
                    .toLowerCase()
                    .trim();

            for (
                const provider
                of providers
            ) {

                const providerSkills =
                    provider.skills || [];

                const hasSkill =
                    providerSkills.some(
                        (skill) => {

                            const providerSkill =
                                String(
                                    skill
                                )
                                    .toLowerCase()
                                    .trim();

                            return (
                                providerSkill.includes(
                                    serviceName
                                ) ||
                                serviceName.includes(
                                    providerSkill
                                )
                            );
                        }
                    );

                if (
                    !hasSkill
                ) {
                    continue;
                }

                const hasConflict =
                    await hasProviderConflict(

                        provider._id,

                        bookingStartTime,

                        bookingEndTime

                    );

                if (
                    !hasConflict
                ) {

                    assignedProvider =
                        provider;

                    break;
                }
            }
        }

        // ----------------------------------------------
        // Booking status
        // ----------------------------------------------

        const bookingStatus =
            assignedProvider
                ? "confirmed"
                : "pending";

        // ----------------------------------------------
        // Create booking
        // ----------------------------------------------

        const booking =
            await Booking.create([{

                userId:
                    req.user._id,

                serviceId,

                providerId:
                    assignedProvider
                        ? assignedProvider._id
                        : null,

                startTime:
                    bookingStartTime,

                endTime:
                    bookingEndTime,

                address,

                phone,

                instruction:
                    instruction || "",

                status:
                    bookingStatus,

                amount:
                    Number(amount),

                paymentStatus:
                    "pending"

            }], { session });

        const createdBooking = booking[0];

        await session.commitTransaction();
        session.endSession();

        // ----------------------------------------------
        // Socket notification
        // ----------------------------------------------

        try {

            const io =
                socket.getIO();

            // Admin
            emitUpdate(
                io,
                "admin",
                "newBooking",
                {
                    booking: createdBooking
                }
            );

            // Provider
            if (
                assignedProvider
            ) {

                emitUpdate(
                    io,
                    assignedProvider._id.toString(),
                    "bookingAssigned",
                    {
                        booking: createdBooking
                    }
                );
            }

        } catch (
            socketError
        ) {

            console.log(
                "Socket notification error:",
                socketError.message
            );
        }

        // ----------------------------------------------
        // Response
        // ----------------------------------------------

        return res
            .status(201)
            .json({

                success:
                    true,

                message:
                    assignedProvider
                        ? "Booking created and provider assigned successfully"
                        : "Booking created successfully. Provider will be assigned soon.",

                data:
                    createdBooking

            });

    } catch (
        error
    ) {
        await session.abortTransaction();
        session.endSession();
        next(error);
    }
};

// ======================================================
// 2. ASSIGN PROVIDER
// PUT /api/bookings/:id/assign-provider
// ======================================================

export const assignProvider = async (
    req,
    res,
    next
) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {

        const {
            id
        } = req.params;

        const {
            providerId
        } = req.body;

        // ----------------------------------------------
        // Validate IDs
        // ----------------------------------------------

        if (
            !isValidObjectId(id)
        ) {
            await session.abortTransaction();
            session.endSession();
            return next(
                new AppError(
                    "Invalid booking ID",
                    400
                )
            );
        }

        if (
            !providerId ||
            !isValidObjectId(
                providerId
            )
        ) {
            await session.abortTransaction();
            session.endSession();
            return next(
                new AppError(
                    "Valid providerId is required",
                    400
                )
            );
        }

        // ----------------------------------------------
        // Find booking
        // ----------------------------------------------

        const booking =
            await Booking.findById(
                id
            ).session(session);

        if (!booking) {
            await session.abortTransaction();
            session.endSession();
            return next(
                new AppError(
                    "Booking not found",
                    404
                )
            );
        }

        // ----------------------------------------------
        // Only pending booking
        // ----------------------------------------------

        if (
            booking.status !==
            "pending"
        ) {
            await session.abortTransaction();
            session.endSession();
            return next(
                new AppError(
                    `Provider can only be assigned to pending booking. Current status: ${booking.status}`,
                    400
                )
            );
        }

        // ----------------------------------------------
        // Find provider (Using Provider model & isVerified)
        // ----------------------------------------------

        const provider =
            await Provider.findOne({

                _id:
                    providerId,

                isVerified: true

            }).session(session);

        if (!provider) {
            await session.abortTransaction();
            session.endSession();
            return next(
                new AppError(
                    "Provider not found or not approved",
                    404
                )
            );
        }

        // ----------------------------------------------
        // Check provider conflict
        // ----------------------------------------------

        const hasConflict =
            await hasProviderConflict(

                provider._id,

                booking.startTime,

                booking.endTime,

                booking._id

            );

        if (
            hasConflict
        ) {
            await session.abortTransaction();
            session.endSession();
            return next(
                new AppError(
                    "Provider already has another booking at this time",
                    400
                )
            );
        }

        // ----------------------------------------------
        // Assign provider
        // ----------------------------------------------

        booking.providerId =
            provider._id;

        booking.status =
            "confirmed";

        await booking.save({ session });

        await session.commitTransaction();
        session.endSession();

        // ----------------------------------------------
        // Socket
        // ----------------------------------------------

        emitBookingUpdate(
            booking
        );

        emitUpdate(
            socket.getIO(),
            provider._id.toString(),
            "bookingAssigned",
            {
                booking
            }
        );

        return res
            .status(200)
            .json({

                success:
                    true,

                message:
                    "Provider assigned successfully",

                data:
                    booking

            });

    } catch (
        error
    ) {
        await session.abortTransaction();
        session.endSession();
        next(error);
    }
};

// ======================================================
// 3. GET ALL BOOKINGS
// GET /api/bookings
// ======================================================

export const getAllBookings = async (
    req,
    res,
    next
) => {

    try {

        const {
            page = 1,
            limit = 10,
            status,
            providerId,
            date
        } = req.query;

        const currentPage =
            Math.max(
                Number(page),
                1
            );

        const currentLimit =
            Math.max(
                Number(limit),
                1
            );

        const query = {};

        // Status filter
        if (
            status
        ) {

            query.status =
                status;
        }

        // Provider filter
        if (
            providerId
        ) {

            if (
                !isValidObjectId(
                    providerId
                )
            ) {

                return next(
                    new AppError(
                        "Invalid provider ID",
                        400
                    )
                );
            }

            query.providerId =
                providerId;
        }

        // Date filter
        if (
            date
        ) {

            const selectedDate =
                new Date(date);

            if (
                isNaN(
                    selectedDate.getTime()
                )
            ) {

                return next(
                    new AppError(
                        "Invalid date",
                        400
                    )
                );
            }

            const nextDate =
                new Date(
                    selectedDate
                );

            nextDate.setDate(
                nextDate.getDate() + 1
            );

            query.startTime = {

                $gte:
                    selectedDate,

                $lt:
                    nextDate

            };
        }

        // Get bookings
        const bookings =
            await Booking.find(
                query
            )

                .populate(
                    "userId",
                    "name email phone role"
                )

                .populate(
                    "providerId",
                    "name email phone role skills"
                )

                .populate(
                    "serviceId"
                )

                .limit(
                    currentLimit
                )

                .skip(
                    (
                        currentPage - 1
                    ) *
                    currentLimit
                )

                .sort({
                    createdAt:
                        -1
                });

        // Count
        const count =
            await Booking.countDocuments(
                query
            );

        return res
            .status(200)
            .json({

                success:
                    true,

                count,

                currentPage,

                totalPages:
                    Math.ceil(
                        count /
                        currentLimit
                    ),

                data:
                    bookings

            });

    } catch (
        error
    ) {

        next(error);
    }
};

// ======================================================
// 4. GET MY BOOKINGS
// GET /api/bookings/my-bookings
// ======================================================

export const getMyBookings = async (req, res, next) => {
    try {
        const bookings = await Booking.find({ userId: req.user._id })
            .populate("serviceId")
            .populate("providerId", "name email phone role skills")
            .sort({ createdAt: -1 });

        // --- YEHAAN ADD KAREN ---
        console.log("Raw Bookings Data:", JSON.stringify(bookings, null, 2));
        // -------------------------

        return res.status(200).json({
            success: true,
            count: bookings.length,
            data: bookings
        });

    } catch (error) {
        next(error);
    }
};

// ======================================================
// 5. GET BOOKING BY ID
// GET /api/bookings/:id
// ======================================================

export const getBookingById = async (
    req,
    res,
    next
) => {

    try {

        const {
            id
        } = req.params;

        if (
            !isValidObjectId(id)
        ) {

            return next(
                new AppError(
                    "Invalid booking ID",
                    400
                )
            );
        }

        const booking =
            await Booking.findById(
                id
            )

                .populate(
                    "userId",
                    "name email phone role"
                )

                .populate(
                    "providerId",
                    "name email phone role skills"
                )

                .populate(
                    "serviceId"
                );

        if (!booking) {

            return next(
                new AppError(
                    "Booking not found",
                    404
                )
            );
        }

        return res
            .status(200)
            .json({

                success:
                    true,

                data:
                    booking

            });

    } catch (
        error
    ) {

        next(error);
    }
};

// ======================================================
// 6. UPDATE BOOKING STATUS (CANCEL OR ROLE-BASED STATUS CHANGE)
// PUT /api/bookings/status/:id
// ======================================================

export const updateBookingStatus = async (
    req,
    res,
    next
) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {

        const {
            id
        } = req.params;

        const {
            status
        } = req.body;

        if (
            !isValidObjectId(id)
        ) {
            await session.abortTransaction();
            session.endSession();
            return next(
                new AppError(
                    "Invalid booking ID",
                    400
                )
            );
        }

        if (
            !status
        ) {
            await session.abortTransaction();
            session.endSession();
            return next(
                new AppError(
                    "Status is required",
                    400
                )
            );
        }

        const booking =
            await Booking.findById(
                id
            ).session(session);

        if (!booking) {
            await session.abortTransaction();
            session.endSession();
            return next(
                new AppError(
                    "Booking not found",
                    404
                )
            );
        }
  // Allowed booking statuses
const allowedStatuses = [
    "pending",
    "confirmed",
    "assigned",
    "in-progress",
    "completed",
    "cancelled",
    "rejected"
];

if (!allowedStatuses.includes(status)) {
    await session.abortTransaction();
    session.endSession();

    return next(
        new AppError(
            `Invalid status. Allowed statuses: ${allowedStatuses.join(", ")}`,
            400
        )
    );
}

// Update booking status
booking.status = status;

// Completed hone par completedAt set karo
if (status === "completed") {
    booking.completedAt = new Date();
}

// Cancel hone par cancelReason optional rakho
if (status === "cancelled" && req.body.cancelReason) {
    booking.cancelReason = req.body.cancelReason;
}

await booking.save({ session });

await session.commitTransaction();
session.endSession();

return res.status(200).json({
    success: true,
    message: "Booking status updated successfully",
    data: booking
});
        // ----------------------------------------------
        // Authorization & Role-Based Validation Check
        // ----------------------------------------------
        const userRole = req.user.role;
        const userIdStr = req.user._id.toString();

        if (status === "cancelled") {
            const isOwner = booking.userId && booking.userId.toString() === userIdStr;
            const isAssignedProvider = booking.providerId && booking.providerId.toString() === userIdStr;
            const isAdmin = userRole === "admin";

            if (!isOwner && !isAssignedProvider && !isAdmin) {
                await session.abortTransaction();
                session.endSession();
                return next(
                    new AppError(
                        "You are not authorized to cancel this booking",
                        403
                    )
                );
            }
        } else {
            const isAssignedProvider = booking.providerId && booking.providerId.toString() === userIdStr;
            const isAdmin = userRole === "admin";

            if (!isAssignedProvider && !isAdmin) {
                await session.abortTransaction();
                session.endSession();
                return next(
                    new AppError(
                        "You are not authorized to update this booking status",
                        403
                    )
                );
            }
        }

        // ----------------------------------------------
        // Allowed transitions
        // ----------------------------------------------

        const transitions = {

            pending: [
                "confirmed",
                "cancelled"
            ],

            confirmed: [
                "provider_dispatched",
                "cancelled"
            ],

            provider_dispatched: [
                "arrived",
                "cancelled"
            ],

            arrived: [
                "progress",
                "cancelled"
            ],

            progress: [
                "completed"
            ],

            completed: [],

            cancelled: []

        };

        if (
            !transitions[
                booking.status
            ]?.includes(
                status
            )
        ) {
            await session.abortTransaction();
            session.endSession();
            return next(
                new AppError(
                    `Cannot change status from ${booking.status} to ${status}`,
                    400
                )
            );
        }

        // ----------------------------------------------
        // Provider dispatched
        // Generate Start OTP
        // ----------------------------------------------

        let generatedOTP =
            null;

        if (
            status ===
            "provider_dispatched"
        ) {

            if (
                !booking.providerId
            ) {
                await session.abortTransaction();
                session.endSession();
                return next(
                    new AppError(
                        "Provider must be assigned before dispatching",
                        400
                    )
                );
            }

            generatedOTP =
                generateOTP();

            booking.startOTP =
                await bcrypt.hash(
                    generatedOTP,
                    10
                );
        }

        // ----------------------------------------------
        // Wallet / Refund Logic for Cancellation
        // ----------------------------------------------
        if (
            status === "cancelled" &&
            booking.paymentStatus === "completed"
        ) {
            await updateBalance(
                booking.userId,
                booking.amount,
                "credit",
                `Refund for cancelled Booking #${booking._id}`,
                booking._id
            );
            booking.paymentStatus = "refunded";
        }

        // ----------------------------------------------
        // Update status
        // ----------------------------------------------

        booking.status =
            status;

        await booking.save({ session });

        await session.commitTransaction();
        session.endSession();

        // Socket
        emitBookingUpdate(
            booking
        );

        return res
            .status(200)
            .json({

                success:
                    true,

                message:
                    "Booking status updated successfully",

                data:
                    booking,

                ...(generatedOTP && {

                    otp:
                        generatedOTP

                })

            });

    } catch (
        error
    ) {
        await session.abortTransaction();
        session.endSession();
        next(error);
    }
};

// ======================================================
// 7. VERIFY START / END OTP
// POST /api/bookings/verify-otp
// ======================================================

export const verifyJobOTP = async (
    req,
    res,
    next
) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {

        const {
            bookingId,
            otp,
            type
        } = req.body;

        if (
            !bookingId ||
            !otp ||
            ![
                "start",
                "end"
            ].includes(type)
        ) {
            await session.abortTransaction();
            session.endSession();
            return next(
                new AppError(
                    "bookingId, otp and valid type are required",
                    400
                )
            );
        }

        if (
            !isValidObjectId(
                bookingId
            )
        ) {
            await session.abortTransaction();
            session.endSession();
            return next(
                new AppError(
                    "Invalid booking ID",
                    400
                )
            );
        }

        const booking =
            await Booking.findById(
                bookingId
            ).session(session);

        if (!booking) {
            await session.abortTransaction();
            session.endSession();
            return next(
                new AppError(
                    "Booking not found",
                    404
                )
            );
        }

        // ----------------------------------------------
        // Authorization Check for OTP Verification
        // ----------------------------------------------
        const userIdStr = req.user._id.toString();
        const userRole = req.user.role;
        const isAssignedProvider = booking.providerId && booking.providerId.toString() === userIdStr;
        const isAdmin = userRole === "admin";

        if (!isAssignedProvider && !isAdmin) {
            await session.abortTransaction();
            session.endSession();
            return next(
                new AppError(
                    "Only the assigned provider or admin can verify the job OTP",
                    403
                )
            );
        }

        // ----------------------------------------------
        // Select OTP field
        // ----------------------------------------------

        const field =
            type === "start"
                ? "startOTP"
                : "endOTP";

        if (
            !booking[field]
        ) {
            await session.abortTransaction();
            session.endSession();
            return next(
                new AppError(
                    "OTP is not available or already used",
                    400
                )
            );
        }

        // ----------------------------------------------
        // Verify OTP
        // ----------------------------------------------

        const isValid =
            await bcrypt.compare(
                String(otp),
                booking[field]
            );

        if (!isValid) {
            await session.abortTransaction();
            session.endSession();
            return next(
                new AppError(
                    "Invalid OTP",
                    400
                )
            );
        }

        // ----------------------------------------------
        // Start OTP
        // ----------------------------------------------

        if (
            type === "start"
        ) {

            if (
                booking.status !==
                "provider_dispatched"
            ) {
                await session.abortTransaction();
                session.endSession();
                return next(
                    new AppError(
                        `Start OTP can only be verified when booking is provider_dispatched. Current status: ${booking.status}`,
                        400
                    )
                );
            }

            booking.status =
                "progress";
        }

        // ----------------------------------------------
        // End OTP
        // ----------------------------------------------

        if (
            type === "end"
        ) {

            if (
                booking.status !==
                "progress"
            ) {
                await session.abortTransaction();
                session.endSession();
                return next(
                    new AppError(
                        `End OTP can only be verified when booking is progress. Current status: ${booking.status}`,
                        400
                    )
                );
            }

            booking.status =
                "completed";

            booking.completedAt =
                new Date();

            // ------------------------------------------
            // Provider earning
            // ------------------------------------------

            if (
                booking.providerId
            ) {

                const providerShare =
                    Number(
                        booking.amount
                    ) * 0.9;

                await updateBalance(

                    booking.providerId,

                    providerShare,

                    "credit",

                    `Earnings from Booking #${booking._id}`,

                    booking._id

                );
            }
        }

        // ----------------------------------------------
        // Remove used OTP
        // ----------------------------------------------

        booking[field] = null;

        await booking.save({ session });

        await session.commitTransaction();
        session.endSession();

        // Socket update
        emitBookingUpdate(
            booking
        );

        return res
            .status(200)
            .json({
                success: true,
                message: type === "start" ? "Job started successfully" : "Job completed successfully",
                data: booking
            });

    } catch (
        error
    ) {
        await session.abortTransaction();
        session.endSession();
        next(error);
    }
};