const Education = require('../models/Education');

exports.getEducation = async (req, res, next) => {
  try {
    const education = await Education.findOne();
    if (!education) return res.status(200).json({ success: true, data: null });
    res.status(200).json({ success: true, data: education });
  } catch (error) { next(error); }
};

exports.updateEducation = async (req, res, next) => {
  try {
    // Strip immutable / internal fields to prevent Mongoose errors
    const { _id, __v, ...updateData } = req.body;

    let education = await Education.findOne();
    if (education) {
      education = await Education.findByIdAndUpdate(education._id, updateData, {
        new: true,
        runValidators: true
      });
    } else {
      // Upsert – create a new record if none exists yet
      education = await Education.create(updateData);
    }
    res.status(200).json({ success: true, data: education });
  } catch (error) { next(error); }
};
