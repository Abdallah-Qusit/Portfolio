const mongoose = require('mongoose');

const CourseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  provider: { type: String, required: true },
  certificateUrl: { type: String },
  completionDate: { type: Date },
  description: { type: String },
  skills: [{ type: String }],
  order: { type: Number, default: 0 }
});

module.exports = mongoose.model('Course', CourseSchema);
