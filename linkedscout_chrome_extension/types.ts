export enum JobType {
  FULL_TIME = 'Full-time',
  PART_TIME = 'Part-time',
  CONTRACT = 'Contract',
  TEMPORARY = 'Temporary',
  INTERNSHIP = 'Internship',
  FREELANCE = 'Freelance',
}

export enum WorkMode {
  ON_SITE = 'On-site',
  REMOTE = 'Remote',
  HYBRID = 'Hybrid',
}

export type JobSource = 'All' | 'LinkedIn' | 'Naukri' | 'Indeed';

export interface SearchFilters {
  datePosted: string;
  jobType: JobType[];
  workMode: WorkMode[];
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface JobListing {
  title: string;
  company: string;
  location: string;
  type: string;
  description: string;
  postedDate?: string;
  applyUrl?: string;
  tags?: string[];
  source?: string;
}

export interface SearchResult {
  jobs: JobListing[];
  groundingChunks: GroundingChunk[];
}