const mongoose = require('mongoose');
const dotenv = require('dotenv');
const fs = require('fs');

// Load env vars
dotenv.config();

// Load models
const User = require('./models/User');
const Project = require('./models/Project');
const Experience = require('./models/Experience');
const Skill = require('./models/Skill');
const Education = require('./models/Education');
const Course = require('./models/Course');

// Connect to DB
mongoose.connect(process.env.MONGO_URI);

const seedData = async () => {
  try {
    // Drop existing collections
    await User.deleteMany();
    await Project.deleteMany();
    await Experience.deleteMany();
    await Skill.deleteMany();
    await Education.deleteMany();
    await Course.deleteMany();

    // Create directories if they don't exist
    const dirs = ['uploads', 'uploads/avatar', 'uploads/cv'];
    dirs.forEach(dir => {
      if (!fs.existsSync(dir)){
        fs.mkdirSync(dir, { recursive: true });
      }
    });

    // Seed Admin User
    const adminUser = await User.create({
      name: 'Your Name',
      email: 'admin@portfolio.com',
      password: 'admin123', // Will be hashed
      title: 'Full Stack Developer',
      bio: 'Passionate full-stack developer with experience in the MEAN stack, creating scalable and responsive web applications.',
      phone: '+1 234 567 8900',
      location: 'New York, USA',
      socialLinks: {
        github: 'https://github.com/yourusername',
        linkedin: 'https://linkedin.com/in/yourusername',
        twitter: 'https://twitter.com/yourusername',
        website: 'https://yourwebsite.com'
      }
    });

    // Seed Projects
    await Project.create([
      {
        title: 'E-Commerce Platform',
        description: 'A full-stack e-commerce application with user authentication, shopping cart, and payment integration. Built using the MEAN stack (MongoDB, Express, Angular, Node.js). Features include product management, order history, and admin dashboard.',
        shortDescription: 'Full-stack e-commerce app with admin dashboard.',
        technologies: ['MongoDB', 'Express', 'Angular', 'Node.js'],
        liveUrl: 'https://example.com',
        githubUrl: 'https://github.com',
        category: 'Web App',
        featured: true,
        order: 1
      },
      {
        title: 'Task Management Tool',
        description: 'A collaborative task management tool allowing teams to create, assign, and track tasks. Features real-time updates using WebSockets, drag-and-drop Kanban boards, and detailed analytics.',
        shortDescription: 'Collaborative task management with real-time updates.',
        technologies: ['React', 'Firebase', 'Tailwind CSS'],
        liveUrl: 'https://example.com',
        githubUrl: 'https://github.com',
        category: 'Web App',
        featured: false,
        order: 2
      },
      {
        title: 'Portfolio Website',
        description: 'A personal portfolio website featuring a 3D robot model, dynamic content fetched from a MongoDB database, and a secure admin dashboard to manage all content without writing code.',
        shortDescription: 'Dynamic portfolio with 3D elements and custom CMS.',
        technologies: ['Angular', 'Three.js', 'Express', 'MongoDB'],
        liveUrl: 'https://example.com',
        githubUrl: 'https://github.com',
        category: 'Web App',
        featured: true,
        order: 3
      }
    ]);

    // Seed Experience
    await Experience.create([
      {
        company: 'Tech Solutions Inc.',
        role: 'Senior Full Stack Developer',
        description: 'Lead developer for enterprise web applications, focusing on scalable architecture and performance optimization.',
        responsibilities: [
          'Architected and developed scalable full-stack applications using the MEAN stack.',
          'Mentored junior developers and conducted code reviews.',
          'Implemented CI/CD pipelines to streamline deployment processes.'
        ],
        startDate: new Date('2021-06-01'),
        endDate: null,
        current: true,
        location: 'Remote',
        order: 1
      },
      {
        company: 'WebDev Agency',
        role: 'Frontend Developer',
        description: 'Developed responsive and interactive user interfaces for various client projects.',
        responsibilities: [
          'Built single-page applications using Angular and React.',
          'Collaborated with designers to implement pixel-perfect UIs.',
          'Optimized web applications for maximum speed and scalability.'
        ],
        startDate: new Date('2018-03-01'),
        endDate: new Date('2021-05-31'),
        current: false,
        location: 'New York, USA',
        order: 2
      }
    ]);

    // Seed Skills
    await Skill.create([
      { name: 'Angular', category: 'Frontend', proficiency: 90, order: 1 },
      { name: 'TypeScript', category: 'Frontend', proficiency: 85, order: 2 },
      { name: 'HTML/CSS', category: 'Frontend', proficiency: 95, order: 3 },
      { name: 'Node.js', category: 'Backend', proficiency: 85, order: 4 },
      { name: 'Express', category: 'Backend', proficiency: 85, order: 5 },
      { name: 'MongoDB', category: 'Database', proficiency: 80, order: 6 },
      { name: 'Git', category: 'Tools', proficiency: 90, order: 7 },
      { name: 'Docker', category: 'DevOps', proficiency: 70, order: 8 }
    ]);

    // Seed Education
    await Education.create([
      {
        institution: 'University of Technology',
        degree: 'Bachelor of Science',
        field: 'Computer Science',
        startDate: new Date('2014-09-01'),
        endDate: new Date('2018-05-31'),
        current: false,
        description: 'Graduated with honors. Relevant coursework: Data Structures, Algorithms, Web Development.',
        grade: '3.8 GPA',
        order: 1
      }
    ]);

    // Seed Courses
    await Course.create([
      {
        title: 'Advanced Angular Patterns',
        provider: 'Frontend Masters',
        completionDate: new Date('2022-11-15'),
        description: 'Deep dive into advanced Angular concepts including state management, performance optimization, and custom directives.',
        skills: ['Angular', 'RxJS', 'Performance'],
        order: 1
      },
      {
        title: 'Node.js Security',
        provider: 'Udemy',
        completionDate: new Date('2021-08-20'),
        description: 'Comprehensive course on securing Node.js applications against common vulnerabilities.',
        skills: ['Node.js', 'Security', 'Express'],
        order: 2
      }
    ]);

    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedData();
