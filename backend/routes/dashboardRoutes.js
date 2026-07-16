const express = require('express');
const protect = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');
const User = require('../models/User');

const { getProjects, getProject, createProject, updateProject, deleteProject, reorderProjects } = require('../controller/projectController');
const { getExperiences, getExperience, createExperience, updateExperience, deleteExperience, reorderExperiences } = require('../controller/experienceController');
const { getSkills, getSkill, createSkill, updateSkill, deleteSkill, reorderSkills } = require('../controller/skillController');
const { getEducation, updateEducation } = require('../controller/educationController');
const { getCourses, getCourse, createCourse, updateCourse, deleteCourse, reorderCourses } = require('../controller/courseController');

const router = express.Router();
router.use(protect);

// Setup multer for file uploads
const storage = multer.diskStorage({
  destination(req, file, cb) {
    let dir = 'uploads/';
    if (file.fieldname === 'cv') dir = 'uploads/cv/';
    else if (file.fieldname === 'avatar') dir = 'uploads/avatar/';
    cb(null, dir);
  },
  filename(req, file, cb) {
    cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
  }
});
const upload = multer({ storage });

// Projects
router.route('/projects').get(getProjects).post(createProject);
router.patch('/projects/reorder', reorderProjects);
router.route('/projects/:id').get(getProject).put(updateProject).delete(deleteProject);

// Experience
router.route('/experience').get(getExperiences).post(createExperience);
router.patch('/experience/reorder', reorderExperiences);
router.route('/experience/:id').get(getExperience).put(updateExperience).delete(deleteExperience);

// Skills
router.route('/skills').get(getSkills).post(createSkill);
router.patch('/skills/reorder', reorderSkills);
router.route('/skills/:id').get(getSkill).put(updateSkill).delete(deleteSkill);

// Education
router.route('/education').get(getEducation).put(updateEducation);

// Courses
router.route('/courses').get(getCourses).post(createCourse);
router.patch('/courses/reorder', reorderCourses);
router.route('/courses/:id').get(getCourse).put(updateCourse).delete(deleteCourse);

// Profile
router.route('/profile')
  .get(async (req, res, next) => {
    try {
      const user = await User.findById(req.user.id).select('-password');
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });
      res.status(200).json({ success: true, data: user });
    } catch (error) { next(error); }
  })
  .put(async (req, res, next) => {
    try {
      const user = await User.findByIdAndUpdate(req.user.id, req.body, { new: true, runValidators: true }).select('-password');
      res.status(200).json({ success: true, data: user });
    } catch (error) { next(error); }
  });

router.post('/cv', upload.single('cv'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Please upload a file' });
    const user = await User.findByIdAndUpdate(req.user.id, { cvPath: `uploads/cv/${req.file.filename}` }, { new: true }).select('-password');
    res.status(200).json({ success: true, data: user });
  } catch (error) { next(error); }
});

router.post('/avatar', upload.single('avatar'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Please upload an image' });
    const user = await User.findByIdAndUpdate(req.user.id, { avatar: `uploads/avatar/${req.file.filename}` }, { new: true }).select('-password');
    res.status(200).json({ success: true, data: user });
  } catch (error) { next(error); }
});

module.exports = router;
