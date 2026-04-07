const express = require('express');
const router = express.Router();
const supplierController = require('../controllers/supplierController');

// POST /supplier - Create a new supplier
router.post('/', supplierController.createSupplier);

// GET /supplier - Get all suppliers
router.get('/', supplierController.getAllSuppliers);

// GET /supplier/:id - Get supplier by ID
router.get('/:id', supplierController.getSupplierById);

// PUT /supplier/:id - Update supplier
router.put('/:id', supplierController.updateSupplier);

// DELETE /supplier/:id - Delete supplier
router.delete('/:id', supplierController.deleteSupplier);

module.exports = router;