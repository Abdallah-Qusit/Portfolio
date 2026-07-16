const mongoose = require('mongoose');

const ExperienceSchema = new mongoose.Schema({
  company: { type: String, required: true },
  role: { type: String, required: true },
  description: { type: String },
  responsibilities: [{ type: String }],
  startDate: { type: Date, required: true },
  endDate: { type: Date },
  current: { type: Boolean, default: false },
  location: { type: String },
  companyLogo: { type: String },
  order: { type: Number, default: 0 }
});

module.exports = mongoose.model('Experience', ExperienceSchema);
