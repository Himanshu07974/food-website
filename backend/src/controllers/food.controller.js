// controllers/food.controller.js
const Food = require('../models/food.model');
const storageService = require('../services/storage.service');
const { v4: uuid } = require('uuid');

// createFood - already similar to your existing code
async function createFood(req, res) {
  try {
    if (!req.file && !req.body.video) {
      return res.status(400).json({ message: "No video uploaded or provided via URL" });
    }

    let videoUrl = req.body.video || null;
    if (req.file) {
      const up = await storageService.uploadFile(req.file.buffer, uuid());
      videoUrl = up.url;
    }

    const { name, description } = req.body;
    const foodItem = new Food({
      name,
      description,
      video: videoUrl,
      foodPartnerId: req.foodPartner?._id ?? req.body.foodPartnerId
    });

    await foodItem.save();
    return res.status(201).json({ message: "Food created successfully", food: foodItem });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Create failed", error: err.message });
  }
}

async function getFoodItems(req, res) {
  try {
    const filter = {};
    if (req.query.foodPartnerId) filter.foodPartnerId = req.query.foodPartnerId;
    const foods = await Food.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ message: "Food items fetched successfully", food: foods });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Fetch failed", error: err.message });
  }
}

async function getFoodById(req, res) {
  try {
    const id = req.params.id;
    const food = await Food.findById(id);
    if (!food) return res.status(404).json({ message: "Food item not found" });
    return res.status(200).json({ food });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Fetch failed", error: err.message });
  }
}

async function updateFood(req, res) {
  try {
    const id = req.params.id;
    const food = await Food.findById(id);
    if (!food) return res.status(404).json({ message: "Food item not found" });

    // Ensure owner
    const ownerId = req.foodPartner?._id?.toString() || req.user?._id?.toString();
    if (!ownerId || food.foodPartnerId.toString() !== ownerId) {
      return res.status(403).json({ message: "Forbidden: not the owner" });
    }

    // update fields
    if (req.body.name) food.name = req.body.name;
    if (req.body.description) food.description = req.body.description;

    if (req.file) {
      const up = await storageService.uploadFile(req.file.buffer, uuid());
      food.video = up.url;
    } else if (req.body.video) {
      food.video = req.body.video;
    }

    await food.save();
    return res.status(200).json({ message: "Food updated", food });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Update failed", error: err.message });
  }
}

async function deleteFood(req, res) {
  try {
    const id = req.params.id;
    const food = await Food.findById(id);
    if (!food) return res.status(404).json({ message: "Food item not found" });

    const ownerId = req.foodPartner?._id?.toString() || req.user?._id?.toString();
    if (!ownerId || food.foodPartnerId.toString() !== ownerId) {
      return res.status(403).json({ message: "Forbidden: not the owner" });
    }

    await Food.deleteOne({ _id: id });
    return res.status(200).json({ message: "Food deleted" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Delete failed", error: err.message });
  }
}

module.exports = {
  createFood,
  getFoodItems,
  getFoodById,
  updateFood,
  deleteFood
};
