import mongoose from 'mongoose';

const upgradeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 60,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    statKey: {
      type: String,
      required: true,
      enum: [
        'damage',
        'fireRate',
        'knockback',
        'moveSpeed',
        'orbitHammer',
        'maxHp',
        'xpMagnet',
        'shockwave',
        'critChance',
      ],
    },
    multiplier: {
      type: Number,
      required: true,
      min: 0,
    },
    rarity: {
      type: String,
      required: true,
      enum: ['common', 'rare', 'epic'],
      default: 'common',
    },
    icon: {
      type: String,
      required: true,
      trim: true,
      maxlength: 16,
    },
  },
  {
    timestamps: true,
  }
);

const Upgrade = mongoose.model('Upgrade', upgradeSchema);

export default Upgrade;
