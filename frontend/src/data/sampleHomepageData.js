/**
 * SAMPLE VISUAL CONTENT ONLY
 * -------------------------
 * This file contains static sample preview data used exclusively for homepage
 * visual development. Live job listings, company profiles, and user metrics
 * will be fetched from the Spring Boot backend API via src/services/.
 */

export const JOB_CATEGORIES = [
  { name: 'Software Development', slug: 'software-development', iconKey: 'Code2', sampleCount: '1,420+ roles' },
  { name: 'Java Developer', slug: 'java-developer', iconKey: 'Coffee', sampleCount: '680+ roles' },
  { name: 'Python Developer', slug: 'python-developer', iconKey: 'Terminal', sampleCount: '740+ roles' },
  { name: 'Frontend Developer', slug: 'frontend-developer', iconKey: 'Layout', sampleCount: '610+ roles' },
  { name: 'Backend Developer', slug: 'backend-developer', iconKey: 'Server', sampleCount: '790+ roles' },
  { name: 'Data Analyst', slug: 'data-analyst', iconKey: 'BarChart3', sampleCount: '520+ roles' },
  { name: 'Data Science', slug: 'data-science', iconKey: 'DatabaseZap', sampleCount: '410+ roles' },
  { name: 'AI and Machine Learning', slug: 'ai-machine-learning', iconKey: 'BrainCircuit', sampleCount: '490+ roles' },
  { name: 'Testing', slug: 'testing', iconKey: 'CheckCircle2', sampleCount: '380+ roles' },
  { name: 'DevOps', slug: 'devops', iconKey: 'GitBranch', sampleCount: '450+ roles' },
  { name: 'UI/UX Designer', slug: 'ui-ux-designer', iconKey: 'Palette', sampleCount: '340+ roles' },
  { name: 'Cloud Computing', slug: 'cloud-computing', iconKey: 'Cloud', sampleCount: '530+ roles' },
  { name: 'Cybersecurity', slug: 'cybersecurity', iconKey: 'ShieldCheck', sampleCount: '360+ roles' },
  { name: 'Database Administrator', slug: 'database-administrator', iconKey: 'Database', sampleCount: '240+ roles' },
  { name: 'Business Analyst', slug: 'business-analyst', iconKey: 'Briefcase', sampleCount: '430+ roles' },
  { name: 'Digital Marketing', slug: 'digital-marketing', iconKey: 'Megaphone', sampleCount: '390+ roles' },
  { name: 'Human Resources', slug: 'human-resources', iconKey: 'Users', sampleCount: '290+ roles' },
  { name: 'Mobile App Development', slug: 'mobile-app-development', iconKey: 'Smartphone', sampleCount: '350+ roles' },
  { name: 'Full Stack Development', slug: 'full-stack-development', iconKey: 'Layers', sampleCount: '820+ roles' },
  { name: 'Technical Support', slug: 'technical-support', iconKey: 'Headphones', sampleCount: '310+ roles' },
];

export const FEATURED_COMPANIES = [
  {
    id: 'comp-1',
    initials: 'NG',
    name: 'NovaGrid AI Systems',
    industry: 'Enterprise AI & Cloud',
    location: 'Bengaluru, India',
    description: 'Building distributed inference platforms and real-time enterprise analytics pipelines.',
    openRoles: 24,
  },
  {
    id: 'comp-2',
    initials: 'FP',
    name: 'FinPulse Technologies',
    industry: 'FinTech & Core Banking',
    location: 'Hyderabad, India',
    description: 'Modernizing high-throughput payment rails with Java 21, microservices, and resilient cloud.',
    openRoles: 18,
  },
  {
    id: 'comp-3',
    initials: 'CP',
    name: 'CloudPeak Solutions',
    industry: 'Cloud Infrastructure',
    location: 'Pune, India',
    description: 'Delivering zero-trust DevSecOps automation and Kubernetes observability suites.',
    openRoles: 15,
  },
  {
    id: 'comp-4',
    initials: 'AH',
    name: 'AstraHealth Digital',
    industry: 'HealthTech Platform',
    location: 'Chennai, India',
    description: 'Connecting clinical care teams with secure patient intelligence and interoperable APIs.',
    openRoles: 12,
  },
  {
    id: 'comp-5',
    initials: 'VP',
    name: 'VertexPay Corp',
    industry: 'Digital Commerce',
    location: 'Gurugram, India',
    description: 'Powering cross-border merchant checkout experiences with low-latency React and Java stacks.',
    openRoles: 21,
  },
  {
    id: 'comp-6',
    initials: 'QS',
    name: 'QuantumScale Labs',
    industry: 'Data Engineering',
    location: 'Remote / Hybrid',
    description: 'Designing lakehouse architectures and applied machine learning workflows for global teams.',
    openRoles: 14,
  },
];

export const LATEST_JOBS = [
  {
    id: 'job-1',
    title: 'Senior Java Spring Boot Developer',
    company: 'FinPulse Technologies',
    location: 'Hyderabad, IN',
    workMode: 'Hybrid',
    experience: '4–7 yrs',
    salary: '₹18L – ₹26L / yr',
    skills: ['Java 21', 'Spring Boot', 'MySQL 8', 'Microservices'],
    posted: '2 days ago',
  },
  {
    id: 'job-2',
    title: 'Full Stack Engineer (React + Java)',
    company: 'VertexPay Corp',
    location: 'Gurugram, IN',
    workMode: 'On-site',
    experience: '3–5 yrs',
    salary: '₹15L – ₹22L / yr',
    skills: ['React.js', 'Spring Security', 'REST APIs', 'JWT'],
    posted: '1 day ago',
  },
  {
    id: 'job-3',
    title: 'AI & Machine Learning Engineer',
    company: 'NovaGrid AI Systems',
    location: 'Bengaluru, IN',
    workMode: 'Hybrid',
    experience: '2–5 yrs',
    salary: '₹20L – ₹30L / yr',
    skills: ['Python', 'NLP', 'PyTorch', 'MLOps'],
    posted: '3 days ago',
  },
  {
    id: 'job-4',
    title: 'Frontend Developer (React & Vite)',
    company: 'AstraHealth Digital',
    location: 'Chennai, IN',
    workMode: 'Remote',
    experience: '2–4 yrs',
    salary: '₹11L – ₹17L / yr',
    skills: ['React.js', 'JavaScript', 'CSS3', 'React Router'],
    posted: 'Today',
  },
  {
    id: 'job-5',
    title: 'Cloud DevOps Engineer',
    company: 'CloudPeak Solutions',
    location: 'Pune, IN',
    workMode: 'Hybrid',
    experience: '3–6 yrs',
    salary: '₹16L – ₹24L / yr',
    skills: ['AWS', 'Docker', 'Kubernetes', 'CI/CD'],
    posted: '4 days ago',
  },
  {
    id: 'job-6',
    title: 'Data Analyst & BI Specialist',
    company: 'QuantumScale Labs',
    location: 'Remote',
    workMode: 'Remote',
    experience: '1–4 yrs',
    salary: '₹9L – ₹14L / yr',
    skills: ['SQL', 'Python', 'Power BI', 'Data Modeling'],
    posted: '2 days ago',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: 'STEP 01',
    iconKey: 'UserPlus',
    title: 'Create Your Career Profile',
    description:
      'Highlight your core technical skills, project experience, preferred locations, and role expectations in minutes.',
  },
  {
    step: 'STEP 02',
    iconKey: 'Sparkles',
    title: 'AI Skill & Resume Intelligence',
    description:
      'Let CareerNova AI evaluate role alignment, surface missing competencies, and benchmark your readiness.',
  },
  {
    step: 'STEP 03',
    iconKey: 'Target',
    title: 'Discover Precision Matches',
    description:
      'Browse curated openings ranked by real skill compatibility rather than generic keyword noise.',
  },
  {
    step: 'STEP 04',
    iconKey: 'TrendingUp',
    title: 'Apply & Track Progress',
    description:
      'Submit structured applications to verified employers and follow every hiring milestone transparently.',
  },
];

export const AI_FEATURES = [
  {
    iconKey: 'FileSearch',
    title: 'AI Resume & Skill Parsing',
    description:
      'Automatically structures your technical stack, certifications, and project impact for faster recruiter discovery.',
  },
  {
    iconKey: 'Compass',
    title: 'Intelligent Role-Fit Scoring',
    description:
      'Understand why a role matches your background with transparent skill-by-skill compatibility breakdowns.',
  },
  {
    iconKey: 'Layers',
    title: 'Actionable Skill Gap Insights',
    description:
      'Identify high-impact skills needed to qualify for senior engineering, data, cloud, or product positions.',
  },
  {
    iconKey: 'Route',
    title: 'Personalized Career Roadmap',
    description:
      'Receive structured milestone guidance tailored to your target domain—from Java Backend to AI Engineering.',
  },
  {
    iconKey: 'MessageSquareCheck',
    title: 'Interview Readiness Prompts',
    description:
      'Prepare confidently with role-aligned technical focus areas and system design study checklists.',
  },
  {
    iconKey: 'LineChart',
    title: 'Market & Compensation Benchmarks',
    description:
      'Compare realistic salary bands and regional demand trends across technology and business disciplines.',
  },
];

export const WHY_CHOOSE_ITEMS = [
  {
    iconKey: 'ShieldCheck',
    title: 'Verified Employer Profiles',
    description: 'Every participating company goes through organization verification to prevent spam listings.',
  },
  {
    iconKey: 'Cpu',
    title: 'Skill-First Matching Engine',
    description: 'Prioritizes proven engineering and domain capabilities over resume formatting tricks.',
  },
  {
    iconKey: 'Clock',
    title: 'Transparent Application Lifecycle',
    description: 'Clear role requirements, realistic compensation ranges, and structured status visibility.',
  },
  {
    iconKey: 'Lock',
    title: 'Candidate-Controlled Privacy',
    description: 'You decide when your profile is visible to recruiters and which opportunities to pursue.',
  },
];

export const CAREER_STATS = [
  { value: '12,500+', label: 'Sample Active Roles', note: 'Across 20 core tech & business tracks' },
  { value: '850+', label: 'Hiring Organizations', note: 'Verified enterprise & growth-stage teams' },
  { value: '94%', label: 'Skill Match Relevance', note: 'Structured AI alignment benchmark' },
  { value: '48 hrs', label: 'Median First Response', note: 'Target hiring team turnaround' },
];

export const TESTIMONIALS = [
  {
    id: 'test-1',
    quote:
      'CareerNova AI highlighted the exact Spring Security and microservice gaps I needed to close before landing my Java backend role.',
    name: 'Ananya Deshmukh',
    role: 'Java Backend Engineer (Sample Story)',
    initials: 'AD',
  },
  {
    id: 'test-2',
    quote:
      'Instead of sifting through hundreds of mismatched applications, our engineering team connects directly with candidates aligned to our stack.',
    name: 'Rohan Kulkarni',
    role: 'Engineering Manager, CloudPeak (Sample Story)',
    initials: 'RK',
  },
  {
    id: 'test-3',
    quote:
      'The category structure and clear skill tags made transitioning from Data Analysis into Machine Learning feel structured and achievable.',
    name: 'Meera Nair',
    role: 'ML Engineer (Sample Story)',
    initials: 'MN',
  },
];
