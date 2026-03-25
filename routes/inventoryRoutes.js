const express = require('express');
const router = express.Router();
const Inventory = require('../models/Inventory');

// get all
router.get('/', async (req, res) => {
  try {
    const inventories = await Inventory.find().populate('product');
    res.status(200).json(inventories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// get inventory by ID (có join với product)
router.get('/:id', async (req, res) => {
  try {
    const inventory = await Inventory.findById(req.params.id).populate('product');
    if (!inventory) return res.status(404).json({ message: 'Inventory not found' });
    res.status(200).json(inventory);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add_stock ({product, quantity}) - POST tăng stock tương ứng với quantity
router.post('/add_stock', async (req, res) => {
  try {
    const { product, quantity } = req.body;
    const inventory = await Inventory.findOneAndUpdate(
      { product },
      { $inc: { stock: quantity } },
      { new: true }
    );
    if (!inventory) return res.status(404).json({ message: 'Inventory not found' });
    res.status(200).json(inventory);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Remove_stock ({product, quantity}) - POST giảm stock tương ứng với quantity
router.post('/remove_stock', async (req, res) => {
  try {
    const { product, quantity } = req.body;
    const inventory = await Inventory.findOne({ product });
    if (!inventory) return res.status(404).json({ message: 'Inventory not found' });
    
    if (inventory.stock < quantity) return res.status(400).json({ message: 'Not enough stock' });
    
    inventory.stock -= quantity;
    await inventory.save();
    
    res.status(200).json(inventory);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// reservation : post ({product, quantity}) - POST giảm stock và tăng reserved
router.post('/reservation', async (req, res) => {
  try {
    const { product, quantity } = req.body;
    const inventory = await Inventory.findOne({ product });
    if (!inventory) return res.status(404).json({ message: 'Inventory not found' });
    
    if (inventory.stock < quantity) return res.status(400).json({ message: 'Not enough stock' });
    
    inventory.stock -= quantity;
    inventory.reserved += quantity;
    await inventory.save();
    
    res.status(200).json(inventory);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// sold : post ({product, quantity}) - POST giảm reservation và tăng soldCount
router.post('/sold', async (req, res) => {
  try {
    const { product, quantity } = req.body;
    const inventory = await Inventory.findOne({ product });
    if (!inventory) return res.status(404).json({ message: 'Inventory not found' });
    
    if (inventory.reserved < quantity) return res.status(400).json({ message: 'Not enough reserved stock' });
    
    inventory.reserved -= quantity;
    inventory.soldCount += quantity;
    await inventory.save();
    
    res.status(200).json(inventory);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
