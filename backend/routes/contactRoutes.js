import express from 'express';
const router = express.Router();

// 🔴 require hata kar modern import use kiya aur .js extension lagaya
import * as controller from '../controllers/contactController.js'; 

// POST /api/contact
router.post("/", controller.createContact);

// 🔴 Purane module.exports ko hata kar modern standard export lagaya:
export default router;