const mongoose = require('mongoose');

const VisitorSchema = new mongoose.Schema({
  ip: String,
  country: String,
  city: String,
  region: String,
  path: String,
  method: String,
  userAgent: String,
  referer: String,
  timestamp: { type: Date, default: Date.now }
});

VisitorSchema.index({ timestamp: -1 });

module.exports = mongoose.model('Visitor', VisitorSchema);
