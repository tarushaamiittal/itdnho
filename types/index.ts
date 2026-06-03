export interface ArchiveRecord {
  id: string
  date_start: string
  date_end: string | null
  title: string
  what_happened: string
  why_it_matters: string
  preamble_tags: string[]
  institution_tags: string[]
  category_tags: string[]
  severity: 1 | 2 | 3 | 4 | 5
  size: 'major' | 'minor'
  sources: Source[]
  confidence: 'High' | 'Medium' | 'Developing'
  status: 'Published' | 'Updated' | 'Retracted'
  created_at: string
  updated_at: string
}

export interface Source {
  title: string
  url: string
  pub: string
}

export interface Submission {
  id: string
  proposed_date: string | null
  proposed_title: string
  proposed_summary: string
  source_urls: string[]
  attachment_urls: string[]
  submitter_email: string | null
  ingest_type: 'human' | 'auto'
  ingest_source_type: string | null
  ingest_source_name: string | null
  ingest_source_party: string | null
  claude_draft: ClaudeDraft | null
  status: SubmissionStatus
  reviewer_notes: string | null
  created_at: string
  updated_at: string
}

export type SubmissionStatus =
  | 'Submitted'
  | 'Triage'
  | 'Intelligence'
  | 'NeedsEvidence'
  | 'FactChecking'
  | 'Approved'
  | 'Rejected'
  | 'Duplicate'
  | 'Published'

export interface ClaudeDraft {
  relevant: boolean
  relevance_score: number
  rejection_reason?: string
  date: string
  title: string
  what_happened: string
  why_it_matters: string
  severity: 1 | 2 | 3 | 4 | 5
  size: 'major' | 'minor'
  confidence: 'High' | 'Medium' | 'Developing'
  preamble_tags: string[]
  institution_tags: string[]
  category_tags: string[]
  sources: Source[]
  draft_notes: string
  requires_verification?: boolean
  verification_queries?: string[]
}

export const SEVERITY = {
  1: { label: 'Foundational', color: '#2d6a4f' },
  2: { label: 'Notable',      color: '#6b4f1a' },
  3: { label: 'Significant',  color: '#9c5a10' },
  4: { label: 'Severe',       color: '#b03a2e' },
  5: { label: 'Critical',     color: '#7b0d1e' },
} as const

export const TAG_DESCRIPTIONS: { [key: string]: string } = {
  UAPA: 'The Unlawful Activities (Prevention) Act — India\'s primary anti-terror law, repeatedly used against activists, academics and journalists. 97%+ under-trial rate documented 2016–2021.',
  PressFreedom: 'Events documenting the restriction, suppression, and capture of independent journalism in India — from Emergency-era censorship to the Adani takeover of NDTV.',
  MinorityPersecution: 'Documented incidents of state and non-state violence, legal discrimination, and institutional targeting of Muslim, Christian, Dalit, and Adivasi communities.',
  WomensRights: 'Failures of state protection for women — including institutional shielding of perpetrators, inadequate investigation of rape cases, and suppression of women\'s protest.',
  ElectoralIntegrity: 'Events affecting the integrity of India\'s electoral process — EVM controversies, voter roll manipulation, the removal of independent oversight, and CCTV evidence destruction.',
  CivilLiberties: 'Restrictions on fundamental rights — freedom of speech, assembly, movement, and due process — by executive action, legislation, or judicial deference.',
  JudicialIntegrity: 'Events raising questions about the independence and integrity of India\'s judiciary — including post-retirement appointments, unexplained wealth, and executive pressure.',
  TribalRights: 'Displacement, dispossession, and violence against Adivasi communities — from AFSPA-covered Northeast India to dam projects and mining operations.',
  LabourRights: 'Suppression of collective bargaining, arrest of workers, and legislative dilution of labour protections.',
  SeditionLaw: 'Use of Section 124A IPC (sedition) and its successor Section 152 BNS against political dissent — 13,000+ charged 2014–2022, 6 convictions.',
  AcademicFreedom: 'Arrests of students and academics, institutional targeting of universities, and curriculum revision to align with ruling party ideology.',
  Surveillance: 'State surveillance of citizens — including the Pegasus spyware revelations, the DPDP Act surveillance architecture, and internet shutdowns.',
  CommunalViolence: 'Documented incidents of religiously-motivated mass violence — including state failure to prevent, investigate, and prosecute perpetrators.',
  Accountability: 'Failures of institutional accountability — where evidence of wrongdoing existed but prosecution, conviction, or political consequence did not follow.',
}
