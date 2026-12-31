import { recordAudit } from '../data/seedStore.js';

export interface FounderProfile {
  name: string;
  designation: string;
  company: string;
  portraitUrl: string;
  linkedinUrl: string;
  email: string;
  officeAddress: string;
  introduction: string;
  about: string[];
  visionHeadline: string;
  visionDescription: string;
  missionAndPhilosophy: string[];
  founderMessage: string[];
  businessStrategy: string;
  aiAutomationVision: string;
  internationalExpansion: string;
  milestones: Array<{ period: string; title: string; detail: string }>;
  updatedAt: string;
}

export interface LeadershipRole {
  id: string;
  title: string;
  department: string;
  occupantName: string | null;
  status: 'confirmed' | 'vacant';
  focusArea: string;
}

const founderProfile: FounderProfile = {
  name: 'Vikash Kumar',
  designation: 'Founder | Director | Chief Executive Officer (CEO)',
  company: 'Nexora Global OS',
  portraitUrl: '/images/founder-vikash-kumar.jpg',
  linkedinUrl: '',
  email: 'info@nexus.akuldravin.com',
  officeAddress: 'F1-01, Sector 15, Noida, Uttar Pradesh, India - 201301',
  introduction:
    'Vikash Kumar is the Founder, Director and Chief Executive Officer of Nexora Global OS, an AI-driven digital transformation and marketing organization focused on helping businesses build, grow and scale in the modern digital economy.',
  about: [
    'Vikash Kumar is the Founder, Director and Chief Executive Officer of Nexora Global OS, an AI-driven digital transformation and marketing organization focused on helping businesses build, grow and scale in the modern digital economy.',
    'With a vision to bring together artificial intelligence, digital marketing, technology and business automation, he is building an integrated ecosystem designed to simplify business operations and accelerate sustainable growth.',
    'His leadership philosophy focuses on innovation, intelligent automation, customer success, transparency and long-term business relationships.',
  ],
  visionHeadline: 'Building a Smarter Digital World with AI & Innovation.',
  visionDescription:
    'Our vision is to empower businesses with intelligent digital solutions, advanced automation and innovative technology that create measurable business value and sustainable growth.',
  missionAndPhilosophy: [
    'Innovation & Intelligent Automation: Replacing fragmented manual operations with unified, human-governed AI workflows.',
    'Customer Success & Transparency: Clear pricing, separate media spend accountability, and measurable business outcomes.',
    'Long-Term Relationships: Building enduring international partnerships anchored in quality, security, and regulatory compliance.',
  ],
  founderMessage: [
    'At Nexora Global OS, we believe that the future of business belongs to organizations that embrace innovation, technology and intelligent automation.',
    'Our mission is to make advanced digital capabilities accessible to businesses, helping them transform ideas into opportunities and opportunities into sustainable success.',
    'We are committed to building meaningful partnerships, delivering quality-driven solutions and creating long-term value for our clients worldwide.',
  ],
  businessStrategy:
    'Nexora Global OS combines performance digital marketing, full-stack web and mobile engineering, and modular enterprise automation under one multi-tenant architecture—enabling startups and enterprises to launch, market, and govern operations seamlessly.',
  aiAutomationVision:
    'AI at Nexora Global OS is designed as an accountable co-pilot: specialist agents accelerate research, SEO/AEO/GEO, creative production, and workflow orchestration while human leaders retain final approval on strategy, finance, legal, and client delivery.',
  internationalExpansion:
    'Headquartered in Noida, Uttar Pradesh, India, Nexora Global OS is architected for global delivery across India, UAE, UK, EU, and the United States with localized currency, tax, and data privacy governance.',
  milestones: [
    {
      period: 'Foundation',
      title: 'Nexora Global OS Architecture & Brand Identity',
      detail: 'Established the unified Digital Marketing, Software Engineering, and AI Automation OS blueprint under Akul Dravin Group.',
    },
    {
      period: 'Platform Build',
      title: 'Multi-Tenant Portal, HRMS, Compliance & 55-Agent AI Engine',
      detail: 'Engineered isolated client portals, statutory document studio, maker-checker payroll, and 24/7 SEO/AIO/GEO automation.',
    },
    {
      period: 'January 1, 2027',
      title: 'Global Launch Edition',
      detail: 'Official rollout of 24 Monthly & One-Time service plans, multi-gateway QR checkout, and international expansion readiness.',
    },
  ],
  updatedAt: new Date().toISOString(),
};

const leadershipRoles: LeadershipRole[] = [
  {
    id: 'role-ceo',
    title: 'Founder & Chief Executive Officer (CEO)',
    department: 'Executive Leadership',
    occupantName: 'Vikash Kumar',
    status: 'confirmed',
    focusArea: 'Overall Corporate Vision, Strategy, AI Transformation & Global Growth',
  },
  {
    id: 'role-director',
    title: 'Director / Executive Leadership',
    department: 'Board & Governance',
    occupantName: null,
    status: 'vacant',
    focusArea: 'Corporate Governance, Legal Entities & Strategic Partnerships',
  },
  {
    id: 'role-cto',
    title: 'Chief Technology Officer (CTO)',
    department: 'Technology & Engineering',
    occupantName: null,
    status: 'vacant',
    focusArea: 'Full-Stack Architecture, Cloud Security, Mobile Apps & Platform Reliability',
  },
  {
    id: 'role-coo',
    title: 'Chief Operating Officer (COO)',
    department: 'Global Operations',
    occupantName: null,
    status: 'vacant',
    focusArea: 'Branch Operations, Delivery SLAs, HRMS & Process Excellence',
  },
  {
    id: 'role-cmo',
    title: 'Chief Marketing Officer (CMO)',
    department: 'Marketing & Brand',
    occupantName: null,
    status: 'vacant',
    focusArea: 'Global Brand Positioning, Demand Generation & Omnichannel Growth',
  },
  {
    id: 'role-head-ai',
    title: 'Head of AI & Automation',
    department: 'AI Workforce',
    occupantName: null,
    status: 'vacant',
    focusArea: 'Multi-Agent Workflows, AI Safety Gates, AEO/GEO & R&D',
  },
  {
    id: 'role-head-dm',
    title: 'Head of Digital Marketing',
    department: 'Digital Marketing',
    occupantName: null,
    status: 'vacant',
    focusArea: 'SEO, Performance Ads, Social Media Studio & Conversion Optimization',
  },
  {
    id: 'role-head-bd',
    title: 'Head of Business Development',
    department: 'Sales & Partnerships',
    occupantName: null,
    status: 'vacant',
    focusArea: 'International Client Acquisition, Enterprise Proposals & Partner Network',
  },
  {
    id: 'role-head-ops',
    title: 'Head of Operations',
    department: 'Operations & Compliance',
    occupantName: null,
    status: 'vacant',
    focusArea: 'Resource Allocation, Statutory Compliance & Quality Assurance',
  },
  {
    id: 'role-head-cs',
    title: 'Client Success Leadership',
    department: 'Client Success',
    occupantName: null,
    status: 'vacant',
    focusArea: 'Client Onboarding, Retention, Executive Reporting & CSAT',
  },
];

export function getFounderAndLeadership() {
  return {
    founder: founderProfile,
    roles: leadershipRoles,
  };
}

export function updateFounderProfile(
  patch: Partial<Pick<FounderProfile, 'introduction' | 'visionHeadline' | 'visionDescription' | 'linkedinUrl' | 'portraitUrl'>>,
  actorId: string,
  actorName: string
) {
  if (typeof patch.introduction === 'string' && patch.introduction.trim()) {
    founderProfile.introduction = patch.introduction.trim();
  }
  if (typeof patch.visionHeadline === 'string' && patch.visionHeadline.trim()) {
    founderProfile.visionHeadline = patch.visionHeadline.trim();
  }
  if (typeof patch.visionDescription === 'string' && patch.visionDescription.trim()) {
    founderProfile.visionDescription = patch.visionDescription.trim();
  }
  if (typeof patch.linkedinUrl === 'string') {
    founderProfile.linkedinUrl = patch.linkedinUrl.trim();
  }
  if (typeof patch.portraitUrl === 'string' && patch.portraitUrl.trim()) {
    founderProfile.portraitUrl = patch.portraitUrl.trim();
  }
  founderProfile.updatedAt = new Date().toISOString();
  recordAudit('tenant-agency-1', actorId, actorName, 'cms.founder_profile.updated', 'founder', 'vikash-kumar');
  return founderProfile;
}

export function updateLeadershipRole(
  roleId: string,
  occupantName: string | null,
  actorId: string,
  actorName: string
) {
  const role = leadershipRoles.find((r) => r.id === roleId);
  if (!role) return null;
  const cleaned = occupantName?.trim() || null;
  role.occupantName = cleaned;
  role.status = cleaned ? 'confirmed' : 'vacant';
  recordAudit('tenant-agency-1', actorId, actorName, 'cms.leadership_role.updated', 'leadership_role', roleId);
  return role;
}
