const Skill = require('../models/Skill');

exports.getSkills = async (req, res, next) => {
  try {
    const skills = await Skill.find().sort({ order: 1 });
    res.status(200).json({ success: true, count: skills.length, data: skills });
  } 
  catch (error) { next(error); }
};

exports.getSkill = async (req, res, next) => {
  try {
    const skill = await Skill.findById(req.params.id);
    if (!skill) return res.status(404).json({ success: false, message: 'Not found' });
    res.status(200).json({ success: true, data: skill });
  } 
  catch (error) { next(error); }
};

exports.createSkill = async (req, res, next) => {
  try {
    const skill = await Skill.create(req.body);
    res.status(201).json({ success: true, data: skill });
  } 
  catch (error) { next(error); }
};

exports.updateSkill = async (req, res, next) => {
  try {
    const { _id, __v, ...updateData } = req.body;
    const skill = await Skill.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    if (!skill) return res.status(404).json({ success: false, message: 'Not found' });
    res.status(200).json({ success: true, data: skill });
  } 
  catch (error) { next(error); }
};

exports.deleteSkill = async (req, res, next) => {
  try {
    const skill = await Skill.findByIdAndDelete(req.params.id);
    if (!skill) return res.status(404).json({ success: false, message: 'Not found' });
    res.status(200).json({ success: true, data: {} });
  } 
  catch (error) { next(error); }
};

exports.reorderSkills = async (req, res, next) => {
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

    await Skill.bulkWrite(operations);

    const skills = await Skill.find().sort({ order: 1 });
    res.status(200).json({ success: true, count: skills.length, data: skills });
  } 
  catch (error) { next(error); }
};
