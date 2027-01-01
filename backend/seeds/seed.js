require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Career = require('../models/Career');
const Skill = require('../models/Skill');
const CareerSkill = require('../models/CareerSkill');
const LearningResource = require('../models/LearningResource');
const Quiz = require('../models/Quiz');
const Job = require('../models/Job');
const InterviewQuestion = require('../models/InterviewQuestion');
const slugify = require('../utils/slugify');
const {
  CAREERS_DATA,
  VERIFIED_RESOURCES,
  SAMPLE_QUIZZES,
  SAMPLE_JOBS,
  SAMPLE_INTERVIEW_BANK,
} = require('./seedData');

const runSeed = async () => {
  await connectDB();
  console.log('Connected to MongoDB. Seeding Career 360 AI database...');

  // 1. Seed development-only admin from environment variables
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const existingAdmin = await User.findOne({ email: adminEmail.toLowerCase() });
    if (!existingAdmin) {
      await User.create({
        name: process.env.ADMIN_NAME || 'Platform Administrator',
        email: adminEmail.toLowerCase(),
        password: adminPassword,
        role: 'admin',
        isActive: true,
      });
      console.log(`Seeded admin account: ${adminEmail}`);
    }
  } else {
    console.log('ADMIN_EMAIL / ADMIN_PASSWORD not set in .env — skipping admin user creation.');
  }

  // 2. Seed Skills & Careers & CareerSkill mappings
  const skillMap = new Map();
  const careerMap = new Map();

  for (const cData of CAREERS_DATA) {
    const careerSlug = slugify(cData.name);
    let career = await Career.findOne({ slug: careerSlug });
    if (!career) {
      career = await Career.create({
        name: cData.name,
        slug: careerSlug,
        category: cData.category,
        description: cData.description,
        requiredEducation: cData.requiredEducation,
        dailyResponsibilities: cData.dailyResponsibilities,
        softSkills: cData.softSkills,
        toolsAndTechnologies: cData.toolsAndTechnologies,
        exampleProjects: cData.exampleProjects,
        relevantJobRoles: cData.relevantJobRoles,
        averageSalaryRange: cData.averageSalaryRange,
        demandLevel: cData.demandLevel,
      });
    }
    careerMap.set(cData.name, career);

    let orderIdx = 0;
    for (const sData of cData.skills) {
      const skillSlug = slugify(sData.name);
      let skill = skillMap.get(skillSlug) || (await Skill.findOne({ slug: skillSlug }));
      if (!skill) {
        skill = await Skill.create({
          name: sData.name,
          slug: skillSlug,
          category: sData.category || 'technical',
          description: sData.desc,
          difficulty: sData.proficiency || 'Beginner',
        });
      }
      skillMap.set(skillSlug, skill);
      skillMap.set(sData.name, skill);

      await CareerSkill.findOneAndUpdate(
        { career: career._id, skill: skill._id },
        {
          importance: sData.importance,
          requiredProficiency: sData.proficiency,
          orderIndex: orderIdx++,
        },
        { upsert: true, new: true }
      );
    }
  }
  console.log(`Seeded ${careerMap.size} careers and ${skillMap.size / 2} unique skills.`);

  // 3. Seed Verified Learning Resources
  for (const resData of VERIFIED_RESOURCES) {
    const skill = skillMap.get(resData.skillName);
    if (!skill) continue;
    const existing = await LearningResource.findOne({ title: resData.title, skill: skill._id });
    if (!existing) {
      await LearningResource.create({
        title: resData.title,
        description: resData.description,
        skill: skill._id,
        url: resData.url,
        resourceType: resData.resourceType,
        difficulty: resData.difficulty,
      });
    }
  }

  // 4. Seed Sample Quizzes
  for (const qData of SAMPLE_QUIZZES) {
    const skill = skillMap.get(qData.skillName);
    const career = careerMap.get(qData.careerName);
    if (!skill) continue;
    const existing = await Quiz.findOne({ title: qData.title });
    if (!existing) {
      await Quiz.create({
        title: qData.title,
        career: career ? career._id : null,
        careerCategory: career ? career.category : '',
        skill: skill._id,
        difficulty: qData.difficulty,
        questions: qData.questions,
        timeLimitMinutes: qData.timeLimitMinutes,
        passingPercentage: qData.passingPercentage,
        source: 'admin',
        isPublished: true,
      });
    }
  }

  // 5. Seed Sample Jobs
  for (const jData of SAMPLE_JOBS) {
    const career = careerMap.get(jData.careerName);
    const existing = await Job.findOne({ title: jData.title, company: jData.company });
    if (!existing) {
      await Job.create({
        title: jData.title,
        company: jData.company,
        location: jData.location,
        workMode: jData.workMode,
        career: career ? career._id : null,
        description: jData.description,
        requiredSkills: jData.requiredSkills,
        experienceLevel: jData.experienceLevel,
        salaryRange: jData.salaryRange,
        applicationUrl: jData.applicationUrl,
        isActive: true,
      });
    }
  }

  // 6. Seed Interview Question Bank
  for (const iq of SAMPLE_INTERVIEW_BANK) {
    const existing = await InterviewQuestion.findOne({ questionText: iq.questionText, isBankQuestion: true });
    if (!existing) {
      await InterviewQuestion.create({
        ...iq,
        isBankQuestion: true,
        source: 'admin',
      });
    }
  }

  console.log('Database seeding completed successfully!');
  await mongoose.disconnect();
};

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
