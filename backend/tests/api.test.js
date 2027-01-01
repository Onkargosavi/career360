process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_123';

const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = require('../app');
const User = require('../models/User');
const Career = require('../models/Career');
const Skill = require('../models/Skill');
const CareerSkill = require('../models/CareerSkill');
const Quiz = require('../models/Quiz');
const Job = require('../models/Job');
const InterviewQuestion = require('../models/InterviewQuestion');
const Resume = require('../models/Resume');

let mongoServer;
let studentToken;
let student2Token;
let adminToken;
let careerId;
let skillId;
let quizId;
let jobId;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  // Seed minimal realistic entities for tests
  const skill = await Skill.create({
    name: 'JavaScript (ES6+)',
    slug: 'javascript-es6',
    category: 'technical',
    description: 'Modern JS fundamentals',
    difficulty: 'Beginner',
  });
  skillId = skill._id;

  const career = await Career.create({
    name: 'MERN Stack Development',
    slug: 'mern-stack-development',
    category: 'Web & Full-Stack',
    description: 'Full-stack JavaScript development',
    exampleProjects: [{ title: 'Auth App', description: 'JWT auth', difficulty: 'Beginner' }],
  });
  careerId = career._id;

  await CareerSkill.create({
    career: career._id,
    skill: skill._id,
    importance: 'must_have',
    requiredProficiency: 'Intermediate',
    orderIndex: 0,
  });

  const quiz = await Quiz.create({
    title: 'JS Basics Quiz',
    career: career._id,
    skill: skill._id,
    difficulty: 'Beginner',
    timeLimitMinutes: 10,
    passingPercentage: 50,
    questions: [
      {
        questionText: 'What does const do?',
        questionType: 'mcq',
        options: ['Block-scoped constant binding', 'Global var', 'Loop', 'None'],
        correctOptionIndices: [0],
        explanation: 'const creates a block-scoped read-only reference.',
        topic: 'Scope',
        marks: 1,
      },
      {
        questionText: 'Async functions return Promises.',
        questionType: 'true_false',
        options: ['True', 'False'],
        correctOptionIndices: [0],
        explanation: 'Async functions always return a Promise.',
        topic: 'Async',
        marks: 1,
      },
    ],
  });
  quizId = quiz._id;

  const job = await Job.create({
    title: 'Junior MERN Developer',
    company: 'TestCorp',
    location: 'Remote',
    workMode: 'Remote',
    career: career._id,
    description: 'Build MERN apps',
    requiredSkills: ['JavaScript (ES6+)'],
    experienceLevel: 'Fresher',
    applicationUrl: 'https://example.com/apply',
  });
  jobId = job._id;

  await InterviewQuestion.create({
    roleTitle: 'MERN Stack Developer',
    category: 'Technical',
    difficulty: 'Beginner',
    topic: 'REST',
    questionText: 'Explain REST.',
    expectedKeyPoints: ['Stateless', 'HTTP verbs'],
    isBankQuestion: true,
    source: 'admin',
  });

  await User.create({
    name: 'Test Admin',
    email: 'admin@test.com',
    password: 'AdminPassword123!',
    role: 'admin',
  });
}, 120000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

describe('Career 360 AI - End-to-End API Workflows', () => {
  test('1. Authentication: registers student, ignores injected role, blocks invalid login & student access to admin', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Alice Student',
      email: 'alice@test.com',
      password: 'Password123!',
      role: 'admin', // attempted privilege escalation
    });
    expect(regRes.statusCode).toBe(201);
    expect(regRes.body.user.role).toBe('student');
    studentToken = regRes.body.token;

    const reg2 = await request(app).post('/api/auth/register').send({
      name: 'Bob Student',
      email: 'bob@test.com',
      password: 'Password123!',
    });
    student2Token = reg2.body.token;

    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'alice@test.com',
      password: 'WrongPassword',
    });
    expect(badLogin.statusCode).toBe(401);

    const noToken = await request(app).get('/api/dashboard/student');
    expect(noToken.statusCode).toBe(401);

    const studentOnAdmin = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(studentOnAdmin.statusCode).toBe(403);

    const adminLogin = await request(app).post('/api/auth/admin/login').send({
      email: 'admin@test.com',
      password: 'AdminPassword123!',
    });
    expect(adminLogin.statusCode).toBe(200);
    adminToken = adminLogin.body.token;

    const adminAnalytics = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminAnalytics.statusCode).toBe(200);
    expect(adminAnalytics.body.analytics.totalStudents).toBe(2);
  });

  test('2. Careers: lists careers, views details, selects career, submits questionnaire', async () => {
    const listRes = await request(app).get('/api/careers');
    expect(listRes.statusCode).toBe(200);
    expect(listRes.body.careers.length).toBeGreaterThanOrEqual(1);

    const selectRes = await request(app)
      .put('/api/users/select-career')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ careerId });
    expect(selectRes.statusCode).toBe(200);

    const recRes = await request(app)
      .post('/api/career-recommendations')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        educationalBackground: 'B.Tech CS',
        technicalInterests: ['Web Development'],
        preferredWorkType: 'Full-stack',
        programmingInterest: 5,
        analyticalInterest: 3,
        designInterest: 3,
        problemSolvingInterest: 4,
        existingSkills: ['JavaScript (ES6+)'],
        careerGoals: 'Become a MERN developer',
      });
    expect(recRes.statusCode).toBe(201);
    expect(recRes.body.record.recommendations.length).toBeGreaterThanOrEqual(1);
  });

  test('3. Quizzes: hides correct answers before submission, scores on backend, updates skill, prevents duplicate submission', async () => {
    const takeRes = await request(app)
      .get(`/api/quizzes/${quizId}/take`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(takeRes.statusCode).toBe(200);
    const questions = takeRes.body.quiz.questions;
    expect(questions[0].correctOptionIndices).toBeUndefined();
    expect(questions[0].explanation).toBeUndefined();

    const subId = 'unique_sub_001';
    const submitRes = await request(app)
      .post('/api/quiz-attempts')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        quizId,
        submissionId: subId,
        timeTakenSeconds: 45,
        answers: [
          { questionId: questions[0]._id, selectedIndices: [0] },
          { questionId: questions[1]._id, selectedIndices: [0] },
        ],
      });
    expect(submitRes.statusCode).toBe(201);
    expect(submitRes.body.attempt.percentage).toBe(100);
    expect(submitRes.body.attempt.passed).toBe(true);

    // Duplicate submission returns existing attempt
    const dupRes = await request(app)
      .post('/api/quiz-attempts')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        quizId,
        submissionId: subId,
        answers: [],
      });
    expect(dupRes.statusCode).toBe(200);
    expect(dupRes.body.duplicate).toBe(true);
  });

  test('4. Roadmaps: generates structured roadmap and updates task completion', async () => {
    const genRes = await request(app)
      .post('/api/roadmaps/generate')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ mode: 'structured' });
    expect(genRes.statusCode).toBe(201);
    expect(genRes.body.tasks.length).toBeGreaterThanOrEqual(1);

    const taskId = genRes.body.tasks[0]._id;
    const patchRes = await request(app)
      .patch(`/api/roadmaps/tasks/${taskId}`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ status: 'completed', projectEvidenceUrl: 'https://github.com/test/repo' });
    expect(patchRes.statusCode).toBe(200);
    expect(patchRes.body.roadmap.completedTasks).toBe(1);
    expect(patchRes.body.roadmap.progressPercentage).toBeGreaterThan(0);
  });

  test('5. Resumes: rejects non-PDF upload and enforces ownership protection', async () => {
    const badUpload = await request(app)
      .post('/api/resumes/upload')
      .set('Authorization', `Bearer ${studentToken}`)
      .attach('resume', Buffer.from('not a pdf'), 'resume.txt');
    expect(badUpload.statusCode).toBe(400);

    // Ownership test
    const doc = await Resume.create({
      user: (await User.findOne({ email: 'alice@test.com' }))._id,
      originalFileName: 'alice.pdf',
      storedFileName: 'alice_1.pdf',
      filePath: '/tmp/alice_1.pdf',
      fileSize: 1024,
      mimeType: 'application/pdf',
      extractedText: 'Alice Resume JavaScript React Node.js',
    });

    const otherUserAccess = await request(app)
      .get(`/api/resumes/${doc._id}`)
      .set('Authorization', `Bearer ${student2Token}`);
    expect(otherUserAccess.statusCode).toBe(404);
  });

  test('6. Jobs & Applications & Dashboard: matches jobs, tracks applications, computes real dashboard stats', async () => {
    const jobsRes = await request(app)
      .get('/api/jobs')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(jobsRes.statusCode).toBe(200);
    expect(jobsRes.body.jobs[0].matchScore).toBeGreaterThan(0);

    const saveRes = await request(app)
      .post(`/api/jobs/${jobId}/save`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(saveRes.statusCode).toBe(200);
    expect(saveRes.body.saved).toBe(true);

    const appRes = await request(app)
      .post('/api/job-applications')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ jobId, status: 'Applied' });
    expect(appRes.statusCode).toBe(201);

    const dashRes = await request(app)
      .get('/api/dashboard/student')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(dashRes.statusCode).toBe(200);
    expect(dashRes.body.dashboard.readiness.overallScore).toBeGreaterThan(0);
    expect(dashRes.body.dashboard.quizPerformance.totalAttempts).toBe(1);
    expect(dashRes.body.dashboard.applicationsCount).toBe(1);
  });
});
