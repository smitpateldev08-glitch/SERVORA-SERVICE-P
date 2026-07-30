import express from 'express';
import { 
    createCategory, getAllCategories, getCategoryById, 
    updateCategory, deleteCategory, searchServicesAndCategories, testRoute 
} from '../controllers/categoryController.js';
import upload from '../middleware/multer.js'; // Ensure your multer is imported

const router = express.Router();

// Static Routes
router.post('/add', upload.single('image'), createCategory);
router.get('/', getAllCategories);      // GET /api/categories
router.get('/all', getAllCategories);    // GET /api/categories/all
router.get('/test', testRoute);          // GET /api/categories/test
router.get('/search', searchServicesAndCategories);

// Dynamic Routes (Always at the end)
router.get('/:id', getCategoryById);
router.put('/:id', upload.single('image'), updateCategory);
router.delete('/:id', deleteCategory);

export default router;