const path = require('path');
const fs = require('fs');
const { UPLOAD_PATH } = require('../config/env');

const UPLOAD_FOLDERS = ['parents', 'students', 'guards', 'captures', 'misc'];

const getImageUrl = (req, filePath) => {
  if (!filePath) return null;
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  return `${baseUrl}/${filePath.replace(/\\/g, '/')}`;
};

const deleteImage = (filePath) => {
  if (!filePath) return;
  const fullPath = path.resolve(filePath);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
};

const ensureUploadDirs = () => {
  UPLOAD_FOLDERS.forEach((folder) => {
    const dir = path.join(UPLOAD_PATH, folder);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
  // Ensure logs dir
  if (!fs.existsSync('logs')) fs.mkdirSync('logs', { recursive: true });
};

module.exports = { getImageUrl, deleteImage, ensureUploadDirs, UPLOAD_FOLDERS };
