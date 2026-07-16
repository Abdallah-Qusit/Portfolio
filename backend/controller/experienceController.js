const Experience = require('../models/Experience');

exports.getExperiences = async (req, res, next) => {
  try {
    const experiences = await Experience.find().sort({ order: 1, startDate: -1 });
    res.status(200).json({ success: true, count: experiences.length, data: experiences });
  } catch (error) { next(error); }
};

exports.getExperience = async (req, res, next) => {
  try {
    const experience = await Experience.findById(req.params.id);
    if (!experience) return res.status(404).json({ success: false, message: 'Not found' });
    res.status(200).json({ success: true, data: experience });
  } catch (error) { next(error); }
};

exports.createExperience = async (req, res, next) => {
  try {
    const experience = await Experience.create(req.body);
    res.status(201).json({ success: true, data: experience });
  } catch (error) { next(error); }
};

exports.updateExperience = async (req, res, next) => {
  try {
    const { _id, __v, ...updateData } = req.body;
    const experience = await Experience.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    if (!experience) return res.status(404).json({ success: false, message: 'Not found' });
    res.status(200).json({ success: true, data: experience });
  } catch (error) { next(error); }
};

exports.deleteExperience = async (req, res, next) => {
  try {
    const experience = await Experience.findByIdAndDelete(req.params.id);
    if (!experience) return res.status(404).json({ success: false, message: 'Not found' });
    res.status(200).json({ success: true, data: {} });
  } catch (error) { next(error); }
};

exports.reorderExperiences = async (req, res, next) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return res.status(400).json({ success: false, message: 'orderedIds array is required' });
    }

    const operations = orderedIds.map((id, index) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { order: index + 1 } }
      }
    }));

    await Experience.bulkWrite(operations);

    const experiences = await Experience.find().sort({ order: 1, startDate: -1 });
    res.status(200).json({ success: true, count: experiences.length, data: experiences });
  } catch (error) { next(error); }
};
