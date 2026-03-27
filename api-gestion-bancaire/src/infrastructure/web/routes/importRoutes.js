const express = require('express');
const multer = require('multer');

// Configuration multer pour upload en mémoire
const upload = multer({ storage: multer.memoryStorage() });

module.exports = (importController) => {
  const router = express.Router();

  // Upload multiple files
  router.post('/import-data', 
    upload.fields([
      { name: 'clients', maxCount: 1 },
      { name: 'loans', maxCount: 1 },
      { name: 'accounts', maxCount: 1 },
      { name: 'overdrafts', maxCount: 1 }
    ]),
    importController.importData
  );

  return router;
};
