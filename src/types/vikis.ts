export type NewsCategory =
  | 'Nigeria'
  | 'Abia'
  | 'Africa'
  | 'World'
  | 'Politics'
  | 'Business'
  | 'Entertainment'
  | 'Sports'
  | 'Technology'
  | 'Health'
  | 'Lifestyle'
  | 'Opinion'
  | 'Investigations'
  | 'Vikis Smart Class'
  | 'Vikis Good News';

export type ContentFormat =
  | 'Breaking News'
  | 'Latest News'
  | 'Verified News Report'
  | 'Editorial Feature'
  | 'Interview'
  | 'Investigation'
  | 'Analysis'
  | 'Opinion'
  | 'Press Release'
  | 'Photojournalism'
  | 'Video Journalism'
  | 'News Archive';

export type WorkflowStage =
  | 'Discovery'
  | 'Assigned'
  | 'Research & Verification'
  | 'Fact-Checked'
  | 'Editing & Headline'
  | 'Rights Cleared'
  | 'Published'
  | 'Correction Logged';

export interface NewsStory {
  id: string;
  title: string;
  deck: string;
  category: NewsCategory;
  format: ContentFormat;
  author: string;
  authorRole: string;
  publishedAt: string;
  readTime: string;
  imageUrl?: string;
  imageCaption?: string;
  imageRightsHolder: string;
  body: string[];
  workflowStage: WorkflowStage;
  humanVerified: boolean;
  verifiedBy?: string;
  sourcesCited: string[];
  isBreaking?: boolean;
  isFeatured?: boolean;
  isSponsored?: boolean;
  sponsorName?: string;
  correctionNote?: string;
  videoDuration?: string;
  wixSlug?: string;
  wixUrl?: string;
  sourceSystem?: 'Wix Headless CMS' | 'Vikis Editorial Desk';
}

export interface WixAuditSummary {
  siteUrl: string;
  clientId: string;
  lastSyncedAt: string | null;
  livePostCount: number;
  categoriesFound: string[];
  syncError: string | null;
}

export interface NewsletterSubscriber {
  id: string;
  name: string;
  email: string;
  focus: string;
  subscribedAt: string;
}

export interface AdEnquiry {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  packageInterest: string;
  budgetRange: string;
  timeline: string;
  notes: string;
  status: 'New' | 'Qualified' | 'Proposal Sent' | 'Active Campaign' | 'Archived';
  createdAt: string;
}

export interface FinancialEntry {
  id: string;
  date: string;
  category: string;
  description: string;
  type: 'Projected Income' | 'Actual Income' | 'Projected Expense' | 'Actual Expense';
  currency: 'NGN' | 'USD';
  amount: number;
  status: 'Planned' | 'Cleared' | 'Pending';
}

export interface PhaseItem {
  id: string;
  phaseNumber: number;
  title: string;
  deliverables: string[];
  status: 'Completed in System' | 'In Progress' | 'Requires Founder Action';
  ownerNote: string;
}

export interface VikisStoreState {
  stories: NewsStory[];
  subscribers: NewsletterSubscriber[];
  adEnquiries: AdEnquiry[];
  financialEntries: FinancialEntry[];
  phases: PhaseItem[];
  wixAudit?: WixAuditSummary;
}
