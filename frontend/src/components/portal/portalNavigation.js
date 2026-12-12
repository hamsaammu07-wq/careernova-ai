export const CANDIDATE_NAV = [
  {
    group: 'Overview',
    items: [
      { label: 'Dashboard', to: '/candidate/dashboard', icon: 'LayoutDashboard' },
      { label: 'My Profile', to: '/candidate/profile', icon: 'User' },
    ],
  },
  {
    group: 'Jobs & Applications',
    items: [
      { label: 'Browse Jobs', to: '/candidate/jobs', icon: 'Briefcase' },
      { label: 'Saved Jobs', to: '/candidate/saved-jobs', icon: 'Bookmark' },
      { label: 'Applied Jobs', to: '/candidate/applied-jobs', icon: 'FileText' },
      { label: 'Application Tracking', to: '/candidate/applications', icon: 'ClipboardCheck' },
    ],
  },
  {
    group: 'AI Career Tools',
    items: [
      { label: 'Resume Upload', to: '/candidate/resume-upload', icon: 'Upload' },
      { label: 'AI Resume Analyzer', to: '/candidate/ai-resume-analyzer', icon: 'FileSearch' },
      { label: 'Skill Gap Analysis', to: '/candidate/skill-gap', icon: 'Target' },
      { label: 'AI Recommendations', to: '/candidate/ai-recommendations', icon: 'Sparkles' },
    ],
  },
  {
    group: 'Preferences',
    items: [
      { label: 'Notifications', to: '/candidate/notifications', icon: 'Bell' },
      { label: 'Account Settings', to: '/candidate/settings', icon: 'Settings' },
    ],
  },
];

export const RECRUITER_NAV = [
  {
    group: 'Overview',
    items: [
      { label: 'Dashboard', to: '/recruiter/dashboard', icon: 'LayoutDashboard' },
      { label: 'Recruiter Profile', to: '/recruiter/profile', icon: 'User' },
      { label: 'Company Profile', to: '/recruiter/company', icon: 'Building2' },
    ],
  },
  {
    group: 'Hiring Pipeline',
    items: [
      { label: 'Post New Job', to: '/recruiter/jobs/new', icon: 'PlusCircle' },
      { label: 'Manage Jobs', to: '/recruiter/jobs', icon: 'Briefcase' },
      { label: 'View Applicants', to: '/recruiter/applicants', icon: 'Users' },
      { label: 'Application Management', to: '/recruiter/applications', icon: 'ClipboardCheck' },
    ],
  },
];

export const ADMIN_NAV = [
  {
    group: 'Operations',
    items: [
      { label: 'Dashboard', to: '/admin/dashboard', icon: 'LayoutDashboard' },
      { label: 'Platform Statistics', to: '/admin/statistics', icon: 'BarChart3' },
    ],
  },
  {
    group: 'Directory & Moderation',
    items: [
      { label: 'Manage Candidates', to: '/admin/candidates', icon: 'Users' },
      { label: 'Manage Recruiters', to: '/admin/recruiters', icon: 'UserCheck' },
      { label: 'Manage Companies', to: '/admin/companies', icon: 'Building2' },
      { label: 'Manage Jobs', to: '/admin/jobs', icon: 'Briefcase' },
      { label: 'Manage Applications', to: '/admin/applications', icon: 'ClipboardCheck' },
    ],
  },
];
