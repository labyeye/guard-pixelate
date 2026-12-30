const FormData = require('form-data');
const fs = require('fs');
const fetch = require('node-fetch');
const { PYTHON_SERVICE_URL } = require('../config/env');
const logger = require('../utils/logger');

const registerFace = async (imagePath, parentId) => {
  const form = new FormData();
  form.append('file', fs.createReadStream(imagePath));
  form.append('parent_id', parentId);

  const res = await fetch(`${PYTHON_SERVICE_URL}/face/register`, {
    method: 'POST',
    body: form,
    headers: form.getHeaders(),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.detail || 'Face registration failed');
  }

  return res.json();
};

const verifyFace = async (imagePath, schoolId) => {
  const form = new FormData();
  form.append('file', fs.createReadStream(imagePath));
  form.append('school_id', schoolId);

  const res = await fetch(`${PYTHON_SERVICE_URL}/face/verify`, {
    method: 'POST',
    body: form,
    headers: form.getHeaders(),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.detail || 'Face verification failed');
  }

  return res.json();
};

const healthCheck = async () => {
  try {
    const AbortController = globalThis.AbortController;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(`${PYTHON_SERVICE_URL}/health`, { signal: controller.signal });
    clearTimeout(timeout);
    return res.ok;
  } catch {
    return false;
  }
};

module.exports = { registerFace, verifyFace, healthCheck };
