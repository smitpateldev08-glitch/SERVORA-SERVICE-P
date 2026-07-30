import express from "express";
import { 
    createService, 
    getServices, 
    getServiceById, 
    updateService, 
    deleteService,
    getFeaturedServices,
    getServicesByCategory // 👈 Imported new controller function
} from "../controllers/serviceController.js";

// Middlewares
import { auth } from "../middleware/auth.js";
import { restrictTo } from "../middleware/roleMiddleware.js";
import upload from "../middleware/multer.js";

const router = express.Router();

/**
 * --- Public Routes ---
 */

// 1. Get Featured Services
router.get("/featured", getFeaturedServices);

// 🛠️ 2. FIXED: Route to get services specifically by Category ID (Placed ABOVE /:id)
router.get("/category/:categoryId", getServicesByCategory);

// 3. Base Routes: Get all services & Create a new service
router.route("/")
  .get(getServices) 
  .post(
      auth, 
      restrictTo("admin", "provider"), // 💡 Security Fix: Customer ko hata diya hai yahan se!
      upload.single("image"), 
      createService
  );

/**
 * --- Protected / Parameterized Routes ---
 */

// 4. ID based Routes: Get single, Update, and Delete (Kept at the very bottom)
router.route("/:id")
  .get(getServiceById) 
  .put(
      auth, 
      restrictTo("admin", "provider"), 
      upload.single("image"), 
      updateService
  )
  .delete(
      auth, 
      restrictTo("admin", "provider"), 
      deleteService
  );

export default router;