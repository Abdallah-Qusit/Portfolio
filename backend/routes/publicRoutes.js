const express = require('express');
const { getProjects, getProject } = require('../controller/projectController');
const { getExperiences, getExperience } = require('../controller/experienceController');
const { getSkills, getSkill } = require('../controller/skillController');
const { getEducation } = require('../controller/educationController');
const { getCourses, getCourse } = require('../controller/courseController');
const User = require('../models/User');
const visitorLogger = require('../middleware/visitorLogger');

const router = express.Router();

router.use(visitorLogger);

router.get('/projects', getProjects);
router.get('/projects/:id', getProject);

router.get('/experience', getExperiences);
router.get('/experience/:id', getExperience);

router.get('/skills', getSkills);
router.get('/skills/:id', getSkill);

router.get('/education', getEducation);

router.get('/courses', getCourses);
router.get('/courses/:id', getCourse);

router.get('/profile', async (req, res, next) => {
  try {
    const user = await User.findOne().select('-password');
    res.status(200).json({ success: true, data: user });
  } catch (error) { next(error); }
});

router.get('/cv/download', async (req, res, next) => {
  try {
    const user = await User.findOne();
    if (!user.cvPath) {
      return res.status(404).json({ success: false, message: 'CV not found' });
    }
    const path = require('path');
    const fs = require('fs');
    const file = path.join(__dirname, '..', user.cvPath);
    
    if (fs.existsSync(file)) {
      res.download(file);
    } else {
      res.status(404).json({ success: false, message: 'File not found on server' });
    }
  } catch (error) { next(error); }
});

module.exports = router;
