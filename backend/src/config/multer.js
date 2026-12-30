const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { MAX_FILE_SIZE, UPLOAD_PATH } = require('./env');

const resolveFolder = (baseUrl, originalUrl) => {
  const url = baseUrl + (originalUrl || '');
  if (url.includes('/parents')) return 'parents';
  if (url.includes('/students')) return 'students';
  if (url.includes('/users')) return 'guards';
  if (url.includes('/face')) return 'captures';
  if (url.includes('/pickups')) return 'captures';
  return 'misc';
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = resolveFolder(req.baseUrl, req.path);
    cb(null, path.join(UPLOAD_PATH, folder));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, `${uuidv4()}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = allowed.test(file.mimetype);
  if (ext && mime) cb(null, true);
  else cb(new Error('Only image files are allowed (jpeg, jpg, png, webp)'));
};

module.exports = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
});
