const mongoose = require('mongoose')

const artworkSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  medium: {
    type: String,
    default: '',
  },
  dimensions: {
    type: String,
    default: '',
  },
  price: {
    type: String,
    default: '',
  },
  notes: {
    type: String,
    default: '',
  },
  available: {
    type: Boolean,
    default: true,
  },
  imageUrl: {
    type: String,
    required: true,
  },
  imagePublicId: {
    type: String,
    required: true,
  },
  order: {
    type: Number,
    default: 0,
  },
}, { timestamps: true })

module.exports = mongoose.model('Artwork', artworkSchema)
