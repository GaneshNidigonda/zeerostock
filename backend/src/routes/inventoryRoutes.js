const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');

// POST /inventory - Create a new inventory item
router.post('/', inventoryController.createInventory);

// GET /inventory - Get all inventory with optional filters
router.get('/', inventoryController.getInventory);

// GET /inventory/grouped - Get inventory grouped by supplier with total value
router.get('/grouped', inventoryController.getInventoryGroupedBySupplier);

// GET /inventory/:id - Get inventory item by ID
router.get('/:id', inventoryController.getInventoryById);

// PUT /inventory/:id - Update inventory item
router.put('/:id', inventoryController.updateInventory);

// DELETE /inventory/:id - Delete inventory item
router.delete('/:id', inventoryController.deleteInventory);

module.exports = router;