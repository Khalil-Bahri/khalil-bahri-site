const express = require('express')
const router = express.Router()
const cloudinary = require('cloudinary').v2
const multer = require('multer')
const { CloudinaryStorage } = require('multer-storage-cloudinary')
const Artwork = require('../models/Artwork')
const adminAuth = require('../middleware/auth')

// Cloudinary storage config
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'khalil-bahri',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 2000, crop: 'limit', quality: 'auto' }],
  },
})

const upload = multer({ storage })

// GET all artworks (public)
router.get('/', async (req, res) => {
  try {
    const artworks = await Artwork.find().sort({ order: 1, createdAt: -1 })
    res.json(artworks)
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch artworks' })
  }
})

// GET single artwork (public)
router.get('/:id', async (req, res) => {
  try {
    const artwork = await Artwork.findById(req.params.id)
    if (!artwork) return res.status(404).json({ error: 'Artwork not found' })
    res.json(artwork)
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch artwork' })
  }
})

// POST create artwork (admin only)
router.post('/', adminAuth, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Image is required' })
    }

    const artwork = new Artwork({
      title: req.body.title || 'Sans titre',
      medium: req.body.medium || '',
      dimensions: req.body.dimensions || '',
      price: req.body.price || '',
      notes: req.body.notes || '',
      available: req.body.available !== 'false',
      imageUrl: req.file.path,
      imagePublicId: req.file.filename,
      order: req.body.order ? parseInt(req.body.order) : 0,
    })

    await artwork.save()
    res.status(201).json(artwork)
  } catch (err) {
    res.status(500).json({ error: 'Failed to create artwork' })
  }
})

// PUT update artwork (admin only)
router.put('/:id', adminAuth, upload.single('image'), async (req, res) => {
  try {
    const artwork = await Artwork.findById(req.params.id)
    if (!artwork) return res.status(404).json({ error: 'Artwork not found' })

    // If a new image was uploaded, delete the old one from Cloudinary
    if (req.file) {
      await cloudinary.uploader.destroy(artwork.imagePublicId)
      artwork.imageUrl = req.file.path
      artwork.imagePublicId = req.file.filename
    }

    artwork.title = req.body.title || artwork.title
    artwork.medium = req.body.medium !== undefined ? req.body.medium : artwork.medium
    artwork.dimensions = req.body.dimensions !== undefined ? req.body.dimensions : artwork.dimensions
    artwork.price = req.body.price !== undefined ? req.body.price : artwork.price
    artwork.notes = req.body.notes !== undefined ? req.body.notes : artwork.notes
    artwork.available = req.body.available !== undefined ? req.body.available !== 'false' : artwork.available
    artwork.order = req.body.order !== undefined ? parseInt(req.body.order) : artwork.order

    await artwork.save()
    res.json(artwork)
  } catch (err) {
    res.status(500).json({ error: 'Failed to update artwork' })
  }
})

// DELETE artwork (admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const artwork = await Artwork.findById(req.params.id)
    if (!artwork) return res.status(404).json({ error: 'Artwork not found' })

    // Delete image from Cloudinary
    await cloudinary.uploader.destroy(artwork.imagePublicId)

    await artwork.deleteOne()
    res.json({ message: 'Artwork deleted' })
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete artwork' })
  }
})

module.exports = router
