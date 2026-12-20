import mongoose from 'mongoose';

const scoreSchema = new mongoose.Schema({
  playerName: {
    type: String,
    required: [true, 'playerName is required'],
    trim: true,
    minlength: [1, 'playerName must be at least 1 character'],
    maxlength: [24, 'playerName cannot exceed 24 characters'],
  },
  score: {
    type: Number,
    required: true,
    min: 0,
  },
  survivalTimeSec: {
    type: Number,
    required: true,
    min: 0,
  },
  kills: {
    type: Number,
    required: true,
    min: 0,
  },
  maxLevel: {
    type: Number,
    required: true,
    min: 1,
  },
  upgradesPicked: {
    type: [String],
    default: [],
  },
  characterId: {
    type: String,
    enum: ['fox', 'monkey', 'modiji'],
    default: 'fox',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

scoreSchema.index({ score: -1, createdAt: 1 });

const Score = mongoose.model('Score', scoreSchema);

export default Score;
