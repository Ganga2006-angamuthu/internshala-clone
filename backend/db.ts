import { UserModel } from "./Model/userModel";
import { InternshipModel } from "./Model/internshipModel";
import { JobModel } from "./Model/jobModel";
import { PostModel } from "./Model/postModel";
import { ApplicationModel } from "./Model/applicationModel";

// 1. OTP Store
export const otpStore = new Map<string, { code: string; expiresAt: number }>();

// 2. User Store (Pre-loaded with Ganga's registered account)
export const userStore = new Map<string, UserModel>([
  [
    "angamuthuganga0@gmail.com",
    {
      email: "angamuthuganga0@gmail.com",
      phone: "9876543210",
      fullName: "Alex Rodriguez",
      friendsCount: 12,
      plan: "gold",
      applicationsCountThisMonth: 0,
      resumeAttached: false,
      resumeData: null,
      resetPasswordRequestsToday: 0,
      lastResetPasswordDate: null
    }
  ]
]);

// 3. Internship Store
export const internshipStore = new Map<string, InternshipModel>([
  [
    "intern-1",
    {
      id: "intern-1",
      title: "Software Engineering Intern",
      company: "Google AI Studio Partner",
      location: "Mumbai",
      stipend: 45000,
      type: "Full-time",
      workFromHome: true,
      category: "Engineering",
      description: "Collaborate with senior researchers to train, test, and align language models.",
      logo: "🧠"
    }
  ],
  [
    "intern-2",
    {
      id: "intern-2",
      title: "Graphic Design Intern",
      company: "VibeDesign Co",
      location: "Chennai",
      stipend: 15000,
      type: "Part-time",
      workFromHome: false,
      category: "Design",
      description: "Create social media assets, marketing decks, and contribute to branding brainstorming sessions.",
      logo: "✏️"
    }
  ],
  [
    "intern-3",
    {
      id: "intern-3",
      title: "MBA Marketing Intern",
      company: "BrandVentures",
      location: "Delhi",
      stipend: 30000,
      type: "Full-time",
      workFromHome: false,
      category: "MBA",
      description: "Develop market entry frameworks, analyze competitor models, and present feedback to executives.",
      logo: "💼"
    }
  ],
  [
    "intern-4",
    {
      id: "intern-4",
      title: "Content Writer Intern",
      company: "MediumScale",
      location: "Mumbai",
      stipend: 12000,
      type: "Part-time",
      workFromHome: true,
      category: "Media",
      description: "Write SEO blogs, product copy, and engage online audiences across technology niches.",
      logo: "✍️"
    }
  ]
]);

// 4. Job Store
export const jobStore = new Map<string, JobModel>([
  [
    "job-1",
    {
      id: "job-1",
      title: "Frontend Developer",
      company: "TechCorp India",
      location: "Mumbai",
      experience: "0-2 years",
      type: "Full-time",
      salary: 12,
      workFromHome: false,
      category: "Engineering",
      description: "Work with modern React and Tailwind CSS to build robust web applications for global clients.",
      logo: "🏢"
    }
  ],
  [
    "job-2",
    {
      id: "job-2",
      title: "Marketing Executive",
      company: "GrowthMinds",
      location: "Bangalore",
      experience: "3-5 years",
      type: "Full-time",
      salary: 8,
      workFromHome: true,
      category: "Marketing",
      description: "Drive organic growth campaigns, handle social media, and coordinate with the content team.",
      logo: "📈"
    }
  ],
  [
    "job-3",
    {
      id: "job-3",
      title: "Product Design Lead",
      company: "Creative Studio",
      location: "Delhi",
      experience: "3-5 years",
      type: "Part-time",
      salary: 18,
      workFromHome: false,
      category: "Design",
      description: "Oversee UX/UI pipelines, craft design systems, and collaborate with product managers.",
      logo: "🎨"
    }
  ],
  [
    "job-4",
    {
      id: "job-4",
      title: "Junior Data Scientist",
      company: "InsightAnalytics",
      location: "Pune",
      experience: "0-2 years",
      type: "Full-time",
      salary: 15,
      workFromHome: true,
      category: "Data Science",
      description: "Clean data pipelines, build predictive models, and provide business analytics insights.",
      logo: "📊"
    }
  ]
]);

// 5. Post Store (Public Space)
export const postStore = new Map<string, PostModel>([
  [
    "post-1",
    {
      id: "post-1",
      authorEmail: "angamuthuganga0@gmail.com",
      authorName: "Alex Rodriguez",
      authorAvatar: "👨‍💻",
      content: "Hello everyone! Just joined the Intern Area platform. Has anyone here secured a Software Engineering internship at Google partner yet? Would love some resume feedback!",
      likes: ["angamuthuganga0@gmail.com"],
      comments: [
        {
          id: "c-1",
          authorName: "Maya Iyer",
          authorEmail: "maya.iyer@columbia.edu",
          content: "Welcome Alex! Be sure to use the Premium Resume Builder to generate a certified CV PDF. It helped me land my interview!",
          createdAt: new Date(Date.now() - 3600000).toISOString()
        }
      ],
      createdAt: new Date(Date.now() - 7200000).toISOString()
    }
  ]
]);

// 6. Application Store
export const applicationStore = new Map<string, ApplicationModel>();
