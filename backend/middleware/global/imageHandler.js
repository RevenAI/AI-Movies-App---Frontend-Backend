import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

class ImageHandler {
  constructor() {
    this.uploadDir = path.join(__dirname, '../../public/uploads/profile_images'); 
    this.initUploadDirectory();
  }

  initUploadDirectory() {
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  getUploadMiddleware() {
    const storage = multer.diskStorage({
      destination: (req, file, cb) => {
        cb(null, this.uploadDir);
      },
      filename: (req, file, cb) => {
        const userId = req.user._id.toString();
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, `user_${userId}${ext}`);
      }
    });

    const fileFilter = (req, file, cb) => {
      const validMimes = ['image/jpeg', 'image/png'];
      const validExts = ['.jpg', '.jpeg', '.png'];
      const ext = path.extname(file.originalname).toLowerCase();

      if (validMimes.includes(file.mimetype) && validExts.includes(ext)) {
        cb(null, true);
      } else {
        cb(new Error('Invalid file type. Only JPEG/PNG allowed'), false); 
      }
    };

    return multer({
      storage,
      fileFilter,
      limits: { fileSize: 2 * 1024 * 1024 } // 2MB
    }).single('avatar');
  }

  async handleProfileImage(userId, file) {
    try {
      // Delete previous image if exists
      await this.deleteUserImage(userId);

      if (!file) {
        return { imageUrl: null }; //No image to process
      }

      const ext = path.extname(file.originalname).toLowerCase();
      const filename = `user_${userId}${ext}`;
      const imageUrl = `/uploads/profile_images/${filename}`;

      return { imageUrl, filename };
    } catch (error) {
      console.error('Image processing error:', error);
      throw error;
    }
  }

  async deleteUserImage(userId) {
    try {
      const files = await fs.promises.readdir(this.uploadDir);
      
      for (const file of files) {
        if (file.startsWith(`user_${userId}`)) {
          await fs.promises.unlink(path.join(this.uploadDir, file));
        }
      }
    } catch (error) {
      if (error.code !== 'ENOENT') { //Ignore "directory doesn't exist" errors
        console.error('Error deleting user image:', error);
        throw error;
      }
    }
  }

  getImageRemovalMiddleware() {
    return (req, res, next) => {
      if (req.body.removeAvatar === 'true') {
        this.deleteUserImage(req.user._id.toString())
          .then(() => next())
          .catch(next);
      } else {
        next();
      }
    };
  }
}

export const imageHandler = new ImageHandler();