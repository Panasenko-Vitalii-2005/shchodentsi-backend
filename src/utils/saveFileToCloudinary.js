import { v2 as cloudinary } from 'cloudinary';

export const saveFileToCloudinary = async (file, assetFolder = 'shchodentsi-dev') => {
  const base64File = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;

  return await cloudinary.uploader.upload(base64File, {
    asset_folder: assetFolder,
    resource_type: 'image',
    secure: true,
  });
};

export const deleteFileFromCloudinary = async (publicId) => {
  if (!publicId) return;

  await cloudinary.uploader.destroy(publicId, {
    resource_type: 'image',
  });
};
