import { axiosInstance } from "../../config/apiConfig";

class ProfileImageUploader {
  constructor() {  
    this.MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
    this.ALLOWED_TYPES = ['image/jpeg', 'image/png'];
    this.ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png'];
    this.IMAGE_ENDPOINT = '/users/me/update-profile-image';
  }

  async uploadImage(file, userId) {
    try {
      this._validateFile(file);

      const formData = new FormData();
      formData.append('avatar', file);
      formData.append('userId', userId);

      const response = await axiosInstance.put(
        this.IMAGE_ENDPOINT,  
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      return {
        success: true,
        imageUrl: response.data.user.profile.avatar,
        user: response.data.user
      };
    } catch (error) {
      console.error('Image upload failed:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to upload image'
      };
    }
  }

  async removeImage(userId) {
    try {
      const response = await axiosInstance.put(
        this.IMAGE_ENDPOINT,  
        { removeImage: 'true', userId },
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        message: response.data.message || 'Avatar removed successfully',
        user: response.data.user
      };
    } catch (error) {
      console.error('Image removal failed:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to remove avatar'
      };
    }
  }

  _validateFile(file) {
    if (!file) {
      throw new Error('No file selected');
    }

    if (!this.ALLOWED_TYPES.includes(file.type)) {
      throw new Error('Only JPEG and PNG images are allowed');
    }

    const fileName = file.name.toLowerCase();
    const isValidExtension = this.ALLOWED_EXTENSIONS.some(ext => fileName.endsWith(ext));
    
    if (!isValidExtension) {
      throw new Error('Invalid file extension. Only .jpg, .jpeg, .png allowed');
    }

    if (file.size > this.MAX_FILE_SIZE) {
      throw new Error('Image size must be less than 2MB');
    }
  }
}

// Export a single instance
export const imageUploader = new ProfileImageUploader();






/* import { axiosInstance } from "../../config/apiConfig";

class ProfileImageUploader {
  constructor() {
    this.MAX_FILE_SIZE = 2 * 1024 * 1024; //2MB
    this.ALLOWED_TYPES = ['image/jpeg', 'image/png'];
    this.ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png'];
    //this.UPLOAD_ENDPOINT = '/api/upload-avatar';
    this.UPLOAD_ENDPOINT = '/users/me';
  }

  async uploadImage(file, userId) {
    try {
      this._validateFile(file);

      const formData = new FormData();
      formData.append('avatar', file);
      formData.append('userId', userId);

      const response = await axiosInstance.put(this.UPLOAD_ENDPOINT, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      return {
        success: true,
        imageUrl: response.data.imageUrl,
        filename: response.data.filename
      };
    } catch (error) {
      console.error('Image upload failed:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to upload image'
      };
    }
  }

  _validateFile(file) {
    if (!file) {
      throw new Error('No file selected');
    }

    if (!this.ALLOWED_TYPES.includes(file.type)) {
      throw new Error('Only JPEG and PNG images are allowed');
    }

    const fileName = file.name.toLowerCase();
    const isValidExtension = this.ALLOWED_EXTENSIONS.some(ext => fileName.endsWith(ext));
    
    if (!isValidExtension) {
      throw new Error('Invalid file extension. Only .jpg, .jpeg, .png allowed');
    }

    if (file.size > this.MAX_FILE_SIZE) {
      throw new Error('Image size must be less than 2MB');
    }
  }
}

export const imageUploader = new ProfileImageUploader(); */