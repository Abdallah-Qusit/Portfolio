const Course = require('../models/Course');

exports.getCourses = async (req, res, next) => {
  try {
    const courses = await Course.find().sort({ order: 1, completionDate: -1 });
    res.status(200).json({ success: true, count: courses.length, data: courses });
  } catch (error) { next(error); }
};

exports.getCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ success: false, message: 'Not found' });
    res.status(200).json({ success: true, data: course });
  } catch (error) { next(error); }
};

exports.createCourse = async (req, res, next) => {
  try {
    const course = await Course.create(req.body);
    res.status(201).json({ success: true, data: course });
  } catch (error) { next(error); }
};

exports.updateCourse = async (req, res, next) => {
  try {
    const { _id, __v, ...updateData } = req.body;
    const course = await Course.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    if (!course) return res.status(404).json({ success: false, message: 'Not found' });
    res.status(200).json({ success: true, data: course });
  } catch (error) { next(error); }
};

exports.deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ success: false, message: 'Not found' });
    res.status(200).json({ success: true, data: {} });
  } catch (error) { next(error); }
};

exports.reorderCourses = async (req, res, next) => {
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

    await Course.bulkWrite(operations);

    const courses = await Course.find().sort({ order: 1, completionDate: -1 });
    res.status(200).json({ success: true, count: courses.length, data: courses });
  } catch (error) { next(error); }
};
