const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Inventory = require('../models/Inventory');

// Mỗi khi tạo product thì sẽ tạo 1 inventory tương ứng
router.post('/', async (req, res) => {
  try {
    const { name, price } = req.body;
    const newProduct = new Product({ name, price });
    await newProduct.save();

    const newInventory = new Inventory({
      product: newProduct._id,
      stock: 0,
      reserved: 0,
      soldCount: 0
    });
    await newInventory.save();

    res.status(201).json({ product: newProduct, inventory: newInventory });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get all products (Optional but helpful for testing)
router.get('/', async (req, res) => {
  try {
    const products = await Product.find();
    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
