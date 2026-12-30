const upload = require('../config/multer');
const { error } = require('../utils/response');

const uploadSingle = (fieldName) => (req, res, next) => {
  upload.single(fieldName)(req, res, (err) => {
    if (err) return error(res, err.message, 400);
    next();
  });
};

const uploadMultiple = (fieldName, maxCount = 5) => (req, res, next) => {
  upload.array(fieldName, maxCount)(req, res, (err) => {
    if (err) return error(res, err.message, 400);
    next();
  });
};

module.exports = { uploadSingle, uploadMultiple };
