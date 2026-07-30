import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';

cloudinary.config({ cloud_name: '...', api_key: '...', api_secret: '...' });

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: { folder: 'services', allowed_formats: ['jpg', 'png'] }
});

export const upload = multer({ storage });