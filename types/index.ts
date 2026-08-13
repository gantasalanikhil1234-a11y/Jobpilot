export type WorkExperience = {
  company_name: string;
  job_title: string;
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  responsibilities: string;
};

export type Education = {
  highest_degree: string;
  field_of_study: string;
  institution_name: string;
  graduation_year: string;
};

export type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  current_title: string | null;
  experience_level: string | null;
  years_experience: number | null;
  skills: string[];
  industries: string[];
  work_experience: WorkExperience[];
  education: Education;
  job_titles_seeking: string[];
  remote_preference: string | null;
  preferred_locations: string[];
  salary_expectation: string | null;
  cover_letter_tone: string | null;
  linkedin_url: string | null;
  portfolio_url: string | null;
  work_authorization: string | null;
  linkedin_connected: boolean;
  resume_pdf_url: string | null;
  is_complete: boolean;
  completion_percentage: number;
  missing_fields: string[];
  created_at: string;
  updated_at: string;
};

export type ResumeSourceType = "uploaded" | "generated" | "tailored";

export type Resume = {
  id: string;
  user_id: string;
  storage_key: string;
  url: string;
  original_filename: string;
  content_type: "application/pdf";
  byte_size: number;
  source_type: ResumeSourceType;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type AgentRunStatus = "running" | "completed" | "failed";

export type AgentRun = {
  id: string;
  user_id: string | null;
  status: AgentRunStatus;
  job_title_searched: string | null;
  location_searched: string | null;
  jobs_found: number;
  started_at: string;
  completed_at: string | null;
  anonymized_at: string | null;
};

export type CompanyResearch = {
  companyOverview: string;
  techStack: string[];
  culture: string[];
  whyThisRole: string;
  yourEdge: string[];
  gapsToAddress: string[];
  smartQuestions: string[];
  interviewPrep: string[];
  sources: string[];
};

export type JobSource = "search" | "url";

export type Job = {
  id: string;
  run_id: string | null;
  user_id: string | null;
  source: JobSource;
  source_url: string | null;
  external_apply_url: string | null;
  title: string | null;
  company: string | null;
  location: string | null;
  salary: string | null;
  job_type: string | null;
  about_role: string | null;
  responsibilities: string[] | null;
  requirements: string[] | null;
  nice_to_have: string[] | null;
  benefits: string[] | null;
  about_company: string | null;
  match_score: number;
  match_reason: string | null;
  matched_skills: string[] | null;
  missing_skills: string[] | null;
  company_research: CompanyResearch | null;
  tailored_resume_url: string | null;
  tailoring_metadata: Record<string, unknown> | null;
  cover_letter: string | null;
  cover_letter_metadata: Record<string, unknown> | null;
  is_tailored: boolean;
  found_at: string;
  anonymized_at: string | null;
};

export type AgentLogLevel = "info" | "success" | "warning" | "error";

export type AgentLog = {
  id: string;
  run_id: string | null;
  user_id: string | null;
  message: string | null;
  level: AgentLogLevel;
  job_id: string | null;
  created_at: string;
  anonymized_at: string | null;
};
