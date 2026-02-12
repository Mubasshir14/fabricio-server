import { v2 as cloudinary } from 'cloudinary';
import config from '../config';

cloudinary.config({
  cloud_name: config.cloudinary_cloud_name,
  api_key: config.cloudinary_api_key,
  api_secret: config.cloudinary_api_secret,
});

/**
 * Upload a PDF buffer to Cloudinary and return a URL that opens in browser
 * @param buffer - PDF file buffer
 * @param filename - desired file name (without extension)
 * @returns secure URL of the uploaded PDF that opens in browser
 */
export const uploadPDFBufferToCloudinary = (
  buffer: Buffer,
  filename: string,
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: 'raw',
        public_id: `invoices/${filename}`,
        folder: 'invoices',
        overwrite: true,
      },
      (error, result) => {
        if (error) return reject(error);
        if (!result || !result.secure_url) return reject(new Error('Upload failed'));

        // Ensure browser opens PDF directly
        // Replace '/upload/' with '/upload/' + no 'fl_attachment'
        const browserFriendlyUrl = result.secure_url.replace('/upload/', '/upload/');
        resolve(browserFriendlyUrl);
      }
    );
    
    
    // const uploadStream = cloudinary.uploader.upload_stream(
    //   {
    //     resource_type: 'raw',
    //     public_id: `invoices/${filename}.pdf`, // <--- ekhane .pdf add korben
    //     folder: 'invoices',
    //     overwrite: true,
    //     format: 'pdf',
    //   },
    //   (error, result) => {
    //     if (error) return reject(error);
    //     if (!result || !result.secure_url)
    //       return reject(new Error('Upload failed'));
    //     resolve(result.secure_url);
    //   },
    // );

    uploadStream.end(buffer); // send buffer to Cloudinary
  });
};
