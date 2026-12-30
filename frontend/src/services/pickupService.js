import { pickupsAPI } from './api';

export const createPickupRequest = async (studentId, parentId, imageUri, verificationMethod = 'face', confidenceScore) => {
  const formData = new FormData();
  formData.append('studentId', studentId);
  if (parentId) formData.append('parentId', parentId);
  formData.append('verificationMethod', verificationMethod);
  if (confidenceScore) formData.append('confidenceScore', String(confidenceScore));
  if (imageUri) {
    formData.append('capturedImage', {
      uri: imageUri,
      type: 'image/jpeg',
      name: 'pickup.jpg',
    });
  }
  return pickupsAPI.create(formData);
};

export const getPickupHistory = (params) => pickupsAPI.getHistory(params);
export const approvePickup = (id, remarks) => pickupsAPI.approve(id, remarks);
export const rejectPickup = (id, reason) => pickupsAPI.reject(id, reason);
