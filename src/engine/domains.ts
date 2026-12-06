import type { DomainNumber } from '../types/exam';

export interface DomainInfo {
  domain: DomainNumber;
  code: string;
  title: string;
  weightPercent: number;
}

export const SY0_701_DOMAINS: Record<DomainNumber, DomainInfo> = {
  1: {
    domain: 1,
    code: '1.0',
    title: 'General Security Concepts',
    weightPercent: 12,
  },
  2: {
    domain: 2,
    code: '2.0',
    title: 'Threats, Vulnerabilities, and Mitigations',
    weightPercent: 22,
  },
  3: {
    domain: 3,
    code: '3.0',
    title: 'Security Architecture',
    weightPercent: 18,
  },
  4: {
    domain: 4,
    code: '4.0',
    title: 'Security Operations',
    weightPercent: 28,
  },
  5: {
    domain: 5,
    code: '5.0',
    title: 'Security Program Management and Oversight',
    weightPercent: 20,
  },
};

export const DOMAIN_LIST: DomainInfo[] = [
  SY0_701_DOMAINS[1],
  SY0_701_DOMAINS[2],
  SY0_701_DOMAINS[3],
  SY0_701_DOMAINS[4],
  SY0_701_DOMAINS[5],
];
