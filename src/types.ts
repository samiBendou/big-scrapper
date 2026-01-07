export type LinkedinContact = {
  name: string;
  subtitle: string;
  info: string;
  linkedin: string;
  location: string;
};

export type ScrappedContact = {
  name: string;
  job: string;
  company: string;
  linkedin: string;
};

export type CleanContact = ScrappedContact & {
  firstName: string;
  lastName: string;
};

export type FullContact = CleanContact & CleanCompany;

export type Company = {
  company: string;
};

export type EnrichedCompany = Company & {
  hostname: string;
  hypotheses: string;
};

export type CleanCompany = EnrichedCompany & {
  domain: string;
  keyword: string;
};
