require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;

const app = express();
app.use(cors());
app.use(express.json());

// 1. Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'szxjspdt',
  api_key: process.env.CLOUDINARY_API_KEY || '492216814148291',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'ePrYB9jQcxgQ1OAnDorCz7AM0IE'
});

// 2. Configure Multer (Memory Storage, Max 5MB)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});

// 3. Connect to MongoDB Atlas
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Connected to MongoDB Atlas'))
  .catch((err) => console.error('DB Error:', err.message));

// 4. Lost & Found Item Schema (with imageUrl)
const itemSchema = new mongoose.Schema({
  itemName: { type: String, required: true },
  type: { type: String, enum: ['Lost', 'Found'], default: 'Lost' },
  location: { type: String, required: true },
  contact: { type: String, required: true },
  imageUrl: { type: String, default: '' },
  isResolved: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const Item = mongoose.model('Item', itemSchema);

// Helper: Upload image buffer to Cloudinary
const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'foundit_items' },
      (error, result) => {
        if (error) reject(error);
        else resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
};

// 5. Health Check Route
app.get('/', (req, res) => {
  res.send('FoundIt API with Image Upload is running!');
});

// 6. Get All Items
app.get('/api/items', async (req, res) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 7. Report New Item (with optional Image Upload)
app.post('/api/items', upload.single('image'), async (req, res) => {
  try {
    let imageUrl = '';
    if (req.file) {
      imageUrl = await uploadToCloudinary(req.file.buffer);
    }

    const newItem = await Item.create({
      itemName: req.body.itemName,
      type: req.body.type,
      location: req.body.location,
      contact: req.body.contact,
      imageUrl
    });

    res.status(201).json(newItem);
  } catch (err) {
    console.error('Upload/Save Error:', err);
    res.status(400).json({ message: err.message });
  }
});

// 8. Toggle Resolved Status
app.put('/api/items/:id', async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    item.isResolved = !item.isResolved;
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 9. Delete Item
app.delete('/api/items/:id', async (req, res) => {
  try {
    await Item.findByIdAndDelete(req.params.id);
    res.json({ message: 'Item deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
