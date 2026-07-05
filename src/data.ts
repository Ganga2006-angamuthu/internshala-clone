import { Job, Internship, Post, User, LoginAttempt } from './types';

export const INITIAL_JOBS: Job[] = [
  {
    id: 'job-1',
    title: 'Frontend Developer',
    company: 'TechCorp India',
    location: 'Mumbai',
    experience: '0-2 years',
    type: 'Full-time',
    salary: 12, // 12 Lakhs
    workFromHome: false,
    category: 'Engineering',
    description: 'Work with modern React and Tailwind CSS to build robust web applications for global clients.',
    logo: '🏢'
  },
  {
    id: 'job-2',
    title: 'Marketing Executive',
    company: 'GrowthMinds',
    location: 'Bangalore',
    experience: '3-5 years',
    type: 'Full-time',
    salary: 8,
    workFromHome: true,
    category: 'Marketing Intern',
    description: 'Drive organic growth campaigns, handle social media, and coordinate with the content team.',
    logo: '📈'
  },
  {
    id: 'job-3',
    title: 'Product Design Lead',
    company: 'Creative Studio',
    location: 'Delhi',
    experience: '3-5 years',
    type: 'Part-time',
    salary: 18,
    workFromHome: false,
    category: 'Design',
    description: 'Oversee UX/UI pipelines, craft design systems, and collaborate with product managers.',
    logo: '🎨'
  },
  {
    id: 'job-4',
    title: 'Junior Data Scientist',
    company: 'InsightAnalytics',
    location: 'Pune',
    experience: '0-2 years',
    type: 'Full-time',
    salary: 15,
    workFromHome: true,
    category: 'Data Science',
    description: 'Clean data pipelines, build predictive models, and provide business analytics insights.',
    logo: '📊'
  }
];

export const INITIAL_INTERNSHIPS: Internship[] = [
  {
    id: 'intern-1',
    title: 'Software Engineering Intern',
    company: 'Google AI Studio Partner',
    location: 'Mumbai',
    stipend: 45000,
    type: 'Full-time',
    workFromHome: true,
    category: 'Engineering',
    description: 'Collaborate with senior researchers to train, test, and align language models.',
    logo: '🧠'
  },
  {
    id: 'intern-2',
    title: 'Graphic Design Intern',
    company: 'VibeDesign Co',
    location: 'Chennai',
    stipend: 15000,
    type: 'Part-time',
    workFromHome: false,
    category: 'Design',
    description: 'Create social media assets, marketing decks, and contribute to branding brainstorming sessions.',
    logo: '✏️'
  },
  {
    id: 'intern-3',
    title: 'MBA Marketing Intern',
    company: 'BrandVentures',
    location: 'Delhi',
    stipend: 30000,
    type: 'Full-time',
    workFromHome: false,
    category: 'MBA',
    description: 'Develop market entry frameworks, analyze competitor models, and present feedback to executives.',
    logo: '💼'
  },
  {
    id: 'intern-4',
    title: 'Content Writer Intern',
    company: 'MediumScale',
    location: 'Mumbai',
    stipend: 12000,
    type: 'Part-time',
    workFromHome: true,
    category: 'Media',
    description: 'Research trending tech topics and write engaging, SEO-optimized blog posts.',
    logo: '✍️'
  }
];

export const INITIAL_POSTS: Post[] = [
  {
    id: 'post-1',
    authorEmail: 'alex@example.com',
    authorName: 'Alex Rodriguez',
    authorAvatar: '👨‍💻',
    content: 'Just started my summer internship at TechCorp! Looking for peers to collaborate on the AI project. Anyone else here in Mumbai? 🚀',
    mediaUrl: 'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?w=800&auto=format&fit=crop&q=60',
    mediaType: 'image',
    likes: ['angamuthuganga0@gmail.com'],
    comments: [
      {
        id: 'c1',
        authorName: 'Rohan Sharma',
        authorEmail: 'rohan@example.com',
        content: 'Congratulations Alex! I am in Mumbai too, let’s connect!',
        createdAt: '2026-07-03T09:00:00Z'
      }
    ],
    createdAt: '2026-07-03T08:30:00Z'
  },
  {
    id: 'post-2',
    authorEmail: 'priya@example.com',
    authorName: 'Priya Patel',
    authorAvatar: '👩‍💼',
    content: 'Completed my Resume Builder process and successfully applied to Google AI Studio Partner! Fingers crossed! 🤞📝',
    likes: [],
    comments: [],
    createdAt: '2026-07-02T15:20:00Z'
  }
];

export const INITIAL_LOGIN_ATTEMPTS: LoginAttempt[] = [
  {
    id: 'log-1',
    email: 'angamuthuganga0@gmail.com',
    timestamp: '2026-07-03 10:42:02',
    browser: 'Chrome',
    os: 'Windows 11',
    deviceType: 'desktop',
    ipAddress: '192.168.1.104',
    status: 'success'
  },
  {
    id: 'log-2',
    email: 'angamuthuganga0@gmail.com',
    timestamp: '2026-07-03 09:15:30',
    browser: 'Safari',
    os: 'iOS 17',
    deviceType: 'mobile',
    ipAddress: '172.56.21.90',
    status: 'failed_mobile_time_window',
    reason: 'Access Blocked (Outside Hours: Mobile logins must be between 10:00 AM and 1:00 PM IST)'
  },
  {
    id: 'log-3',
    email: 'angamuthuganga0@gmail.com',
    timestamp: '2026-07-02 18:30:11',
    browser: 'Firefox',
    os: 'macOS Sonoma',
    deviceType: 'laptop',
    ipAddress: '10.0.0.82',
    status: 'success'
  }
];

import { TRANSLATIONS as IMPORTED_TRANSLATIONS } from './translations';
export const TRANSLATIONS = IMPORTED_TRANSLATIONS;
