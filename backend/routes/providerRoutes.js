import express from 'express';
import { providerAuth } from '../middleware/providerAuth.js';
import * as controller from '../controllers/providerController.js';

const router = express.Router();

// =========================================
// AUTH ROUTES
// =========================================
router.post('/register', controller.createProvider);
router.post('/login', controller.loginProvider);
router.post('/logout', providerAuth, controller.logoutProviders);

// =========================================
// PUBLIC / SEARCH ROUTES
// =========================================
router.get('/all', controller.getAllProviders);
router.get('/top', controller.getTopProviders);

// =========================================
// SERVICE SPECIFIC ROUTE 
// (Yeh dynamic /:id route se pehle hona zaroori hai)
// =========================================
router.get('/service/:serviceId', controller.getProvidersByService);

// =========================================
// PROVIDER MANAGEMENT (AUTH REQUIRED)
// =========================================

// Dashboard
router.get('/dashboard/stats', providerAuth, controller.getProviderDashboard);

// Profile Management
router.get('/profile/me', providerAuth, controller.getProviderProfile);
router.put('/profile/update', providerAuth, controller.updateProviderProfile);

// Availability
router.put('/toggle-availability', providerAuth, controller.toggleAvailability);

// Services
router.get('/my-services', providerAuth, controller.getProvidersServices);

// Bookings Management
router.get('/my-bookings', providerAuth, controller.getProviderBookings);
router.patch('/booking/status/:id', providerAuth, controller.updateBookingStatusByProvider);

// =========================================
// DYNAMIC ROUTES (HAMESHA SABSE LAST MEIN)
// =========================================
router.patch('/:id', controller.updateProviderById);
router.get('/:id', controller.getProviderById);

export default router;