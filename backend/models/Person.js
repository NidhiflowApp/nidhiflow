const mongoose = require("mongoose");

const personSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
});

personSchema.index({ user: 1, name: 1 }, { unique: true });

module.exports = mongoose.model("Person", personSchema);
