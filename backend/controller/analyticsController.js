const Visitor = require('../models/Visitor');
const Project = require('../models/Project');
const Message = require('../models/Message');
const Skill = require('../models/Skill');


exports.getOverview = async (req, res, next) => {
  try {
    const totalVisitors = await Visitor.countDocuments();
    const uniqueVisitors = (await Visitor.distinct('ip')).length;

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const visitorsToday = await Visitor.countDocuments({ timestamp: { $gte: startOfToday } });

    const totalProjects = await Project.countDocuments();
    const totalMessages = await Message.countDocuments();
    const totalSkills = await Skill.countDocuments();

    res.status(200).json({
      success: true,
      data: {
        totalVisitors,
        uniqueVisitors,
        visitorsToday,
        totalProjects,
        totalMessages,
        totalSkills
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getByCountry = async (req, res, next) => {
  try {
    const data = await Visitor.aggregate([
      { $group: { _id: "$country", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.getOverTime = async (req, res, next) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const data = await Visitor.aggregate([
      { $match: { timestamp: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$timestamp" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.getRecent = async (req, res, next) => {
  try {
    const visitors = await Visitor.find().sort({ timestamp: -1 }).limit(50);
    res.status(200).json({ success: true, count: visitors.length, data: visitors });
  } catch (error) {
    next(error);
  }
};