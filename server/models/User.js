const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, minlength: 6 },
    phone: { type: String, default: '' },
    ward: { type: String, default: '' },
    role: { type: String, enum: ['citizen', 'authority'], default: 'citizen' },
    reportsCount: { type: Number, default: 0 },
    badge: {
      type: String,
      enum: ['newcomer', 'active_citizen', 'ward_champion', 'civic_hero'],
      default: 'newcomer',
    },
    avatar: { type: String, default: '' },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Auto-update badge based on report count
userSchema.methods.updateBadge = function () {
  if (this.reportsCount >= 50) this.badge = 'civic_hero';
  else if (this.reportsCount >= 20) this.badge = 'ward_champion';
  else if (this.reportsCount >= 5) this.badge = 'active_citizen';
  else this.badge = 'newcomer';
};

module.exports = mongoose.model('User', userSchema);
