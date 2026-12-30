import { faceAPI } from './api';

export const registerParentFace = async (parentId, imageUri) => {
  const formData = new FormData();
  formData.append('parentId', parentId);
  formData.append('photo', {
    uri: imageUri,
    type: 'image/jpeg',
    name: 'face.jpg',
  });
  return faceAPI.register(formData);
};

export const verifyParentFace = async (imageUri) => {
  const formData = new FormData();
  formData.append('image', {
    uri: imageUri,
    type: 'image/jpeg',
    name: 'capture.jpg',
  });
  return faceAPI.verify(formData);
};
