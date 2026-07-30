import express from 'express';
import { 
    createSubcategory, 
    getSubcategories, 
    getSubcategoryById, 
    updateSubcategory, 
    deleteSubcategory, 
    searchSubcategories 
} from '../controllers/subcategoryController.js';
import upload from '../middleware/multer.js';

const router = express.Router();

router.get('/search', searchSubcategories);

router.get('/category/:categoryId', getSubcategories);

router.route('/')
    .get(getSubcategories)
    .post(upload.single('image'), createSubcategory);

router.route('/:id')
    .get(getSubcategoryById)
    .put(upload.single('image'), updateSubcategory)
    .delete(deleteSubcategory);

export default router;