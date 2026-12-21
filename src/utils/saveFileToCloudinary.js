import { v2 as cloudinary } from 'cloudinary';

export const saveFileToCloudinary = async (file, folder = 'shchodentsi-dev') => {
  const base64File = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;

  return await cloudinary.uploader.upload(base64File, {
    folder,
    resource_type: 'image',
    secure: true,
  });
};
