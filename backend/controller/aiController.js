const { GoogleGenerativeAI } = require('@google/generative-ai');
const User = require('../models/User');
const Project = require('../models/Project');
const Skill = require('../models/Skill');
const Course = require('../models/Course');
const Experience = require('../models/Experience');
const Education = require('../models/Education');

const MODEL_NAME = 'gemini-1.5-flash';

const ACTIONS = {
  title_description: 'title_description',
  recommend_projects: 'recommend_projects',
  recommend_skills: 'recommend_skills',
  recommend_courses: 'recommend_courses',
  improve_resume: 'improve_resume'
};

const ACTION_ALIASES = {
  project: ACTIONS.title_description,
  projects: ACTIONS.title_description,
  experience: ACTIONS.title_description,
  skill: ACTIONS.title_description,
  skills: ACTIONS.title_description,
  course: ACTIONS.title_description,
  courses: ACTIONS.title_description,
  resume: ACTIONS.improve_resume,
  cv: ACTIONS.improve_resume
};

function normalizeAction(action = '') {
  const normalized = String(action).trim().toLowerCase().replace(/[\s-]+/g, '_');
  return ACTION_ALIASES[normalized] || normalized;
}

function safeJsonParse(responseText) {
  const cleaned = String(responseText)
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch (error) {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      return JSON.parse(match[0]);
    }
    throw error;
  }
}

function compactText(value, limit = 160) {
  if (!value) return '';
  const text = String(value).replace(/\s+/g, ' ').trim();
  if (text.length <= limit) return text;
  return `${text.slice(0, limit - 1).trim()}…`;
}

async function getPortfolioSnapshot(userId) {
  const [user, projects, skills, courses, experiences, education] = await Promise.all([
    User.findById(userId).select('-password'),
    Project.find().sort({ order: 1, createdAt: -1 }),
    Skill.find().sort({ order: 1, proficiency: -1 }),
    Course.find().sort({ order: 1, completionDate: -1 }),
    Experience.find().sort({ order: 1, startDate: -1 }),
    Education.find().sort({ order: 1, startDate: -1 })
  ]);

  if (!user) {
    const error = new Error('User profile not found');
    error.statusCode = 404;
    throw error;
  }

  return {
    profile: {
      name: user.name,
      title: user.title,
      bio: user.bio,
      location: user.location,
      socialLinks: user.socialLinks || {},
      cvPath: user.cvPath || null
    },
    projects: projects.map((project) => ({
      title: project.title,
      description: compactText(project.description, 220),
      technologies: project.technologies || [],
      category: project.category || '',
      featured: Boolean(project.featured)
    })),
    skills: skills.map((skill) => ({
      name: skill.name,
      category: skill.category,
      proficiency: skill.proficiency
    })),
    courses: courses.map((course) => ({
      title: course.title,
      provider: course.provider,
      description: compactText(course.description, 180),
      skills: course.skills || []
    })),
    experiences: experiences.map((experience) => ({
      company: experience.company,
      role: experience.role,
      description: compactText(experience.description, 180),
      responsibilities: experience.responsibilities || []
    })),
    education: education.map((entry) => ({
      institution: entry.institution,
      degree: entry.degree,
      field: entry.field,
      description: compactText(entry.description, 160)
    }))
  };
}

function portfolioSummary(portfolio) {
  const topSkills = portfolio.skills.slice(0, 10).map((skill) => `${skill.name} (${skill.category})`).join(', ') || 'No skills added yet';
  const projectNames = portfolio.projects.slice(0, 6).map((project) => project.title).join(', ') || 'No projects added yet';
  const courseNames = portfolio.courses.slice(0, 5).map((course) => course.title).join(', ') || 'No courses added yet';
  const experienceNames = portfolio.experiences.slice(0, 4).map((experience) => `${experience.role} at ${experience.company}`).join(', ') || 'No experience added yet';

  return [
    `Profile: ${portfolio.profile.name || 'Unnamed developer'}`,
    `Current title: ${portfolio.profile.title || 'Not set'}`,
    `Bio: ${portfolio.profile.bio || 'Not set'}`,
    `Top skills: ${topSkills}`,
    `Projects: ${projectNames}`,
    `Courses: ${courseNames}`,
    `Experience: ${experienceNames}`
  ].join('\n');
}

function buildPrompt(action, portfolio, notes) {
  const context = portfolioSummary(portfolio);
  const userNotes = notes ? String(notes).trim() : 'No extra notes provided.';

  switch (action) {
    case ACTIONS.title_description:
      return `You are an expert portfolio writer.
Create a polished title and description from the user's notes and existing portfolio context.
Make it sound professional, concise, and credible for a software developer portfolio.

Portfolio context:
${context}

User notes:
${userNotes}

Return only valid JSON in this exact shape:
{
  "title": "Professional title",
  "description": "Professional description"
}`;

    case ACTIONS.recommend_projects:
      return `You are an AI career coach for software developers.
Recommend project ideas that fit the user's current portfolio, skill level, and next-step growth.
Focus on projects that strengthen the portfolio and fill gaps.

Portfolio context:
${context}

User notes:
${userNotes}

Return only valid JSON in this exact shape:
{
  "ideas": [
    {
      "title": "Project title",
      "description": "What the project does and why it matters",
      "whyItFits": "Why this is a good next project",
      "techStack": ["Tech 1", "Tech 2", "Tech 3"]
    }
  ]
}`;

    case ACTIONS.recommend_skills:
      return `You are an AI career coach for software developers.
Recommend the next technologies or skills the user should learn based on their current portfolio.
Prioritize high-impact skills that match their direction.

Portfolio context:
${context}

User notes:
${userNotes}

Return only valid JSON in this exact shape:
{
  "prioritySkills": [
    {
      "name": "Skill name",
      "reason": "Why this is the next best skill to learn",
      "level": "Beginner | Intermediate | Advanced"
    }
  ],
  "roadmap": ["Step 1", "Step 2", "Step 3"]
}`;

    case ACTIONS.recommend_courses:
      return `You are an AI career coach for software developers.
Recommend courses tailored to the user's current skills and portfolio goals.
Prefer practical, portfolio-building courses.

Portfolio context:
${context}

User notes:
${userNotes}

Return only valid JSON in this exact shape:
{
  "courses": [
    {
      "title": "Course title",
      "provider": "Course provider suggestion",
      "reason": "Why this course is relevant",
      "topics": ["Topic 1", "Topic 2"]
    }
  ]
}`;

    case ACTIONS.improve_resume:
      return `You are a senior resume reviewer for software developers.
Review the user's stored portfolio data and suggest professional resume improvements.
Rewrite the summary to be stronger, highlight missing keywords, and suggest bullet points.
Do not invent achievements that are not supported by the portfolio context.

Portfolio context:
${context}

User notes:
${userNotes}

Return only valid JSON in this exact shape:
{
  "headline": "Improved resume headline",
  "summary": "Improved professional summary",
  "strengths": ["Strength 1", "Strength 2"],
  "improvements": ["Improvement 1", "Improvement 2"],
  "bulletPoints": ["Resume bullet 1", "Resume bullet 2"]
}`;

    default:
      throw new Error('Unsupported AI action');
  }
}

async function generateCareerCenterContent(req, res, next) {
  try {
    const action = normalizeAction(req.body.action || req.body.type || 'title_description');
    const notes = req.body.notes || req.body.prompt || '';

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ success: false, message: 'Gemini API key is not configured' });
    }

    if (!Object.values(ACTIONS).includes(action)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid AI action'
      });
    }

    const portfolio = await getPortfolioSnapshot(req.user.id);
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });
    const prompt = buildPrompt(action, portfolio, notes);

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    const parsedData = safeJsonParse(responseText);

    return res.status(200).json({
      success: true,
      data: {
        action,
        ...parsedData
      }
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }

    if (error instanceof SyntaxError) {
      return res.status(500).json({ success: false, message: 'AI returned invalid JSON format' });
    }

    next(error);
  }
}

exports.generateCareerCenterContent = generateCareerCenterContent;
