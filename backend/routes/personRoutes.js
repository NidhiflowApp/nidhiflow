const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Person = require("../models/Person");
const protect = require("../middleware/authMiddleware");

// All Person routes require authentication.
router.use(protect);

// Get only the logged-in user's persons
router.get("/", async (req, res) => {
  try {
    const persons = await Person.find({ user: req.user._id }).sort({ name: 1 });
    res.json(persons);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch persons" });
  }
});

// Delete only a person owned by the logged-in user
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid person ID" });
    }

    const person = await Person.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!person) {
      return res.status(404).json({
        message: "Person not found or you don't have permission to delete it",
      });
    }

    res.json({ message: "Person deleted" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete person" });
  }
});

// Add a person for the logged-in user
router.post("/", async (req, res) => {
  try {
    if (typeof req.body.name !== "string" || !req.body.name.trim()) {
      return res.status(400).json({ message: "Name is required" });
    }

    const name = req.body.name.trim();

    const count = await Person.countDocuments({ user: req.user._id });

    if (count >= 6) {
      return res.status(400).json({
        message: "Maximum 6 persons allowed per account",
      });
    }

    const existing = await Person.findOne({
      user: req.user._id,
      name,
    });

    if (existing) {
      return res.status(400).json({
        message: "Person already exists",
      });
    }

    const newPerson = new Person({
      name,
      user: req.user._id,
    });

    const savedPerson = await newPerson.save();
    res.status(201).json(savedPerson);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        message: "Person already exists",
      });
    }

    res.status(500).json({ message: "Failed to add person" });
  }
});

module.exports = router;
