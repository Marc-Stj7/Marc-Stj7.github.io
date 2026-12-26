import type { ProjectCategory } from '../types';

/** Illustrations schématiques, une par catégorie de projet (public/illustrations/). Elles décorent : elles ne prouvent rien. */
export const illustrations: Record<ProjectCategory, string> = {
  'pki-security': '/illustrations/pki-security.svg',
  'security-ops': '/illustrations/security-ops.svg',
  'sys-terminal': '/illustrations/sys-terminal.svg',
  'ai-augmented': '/illustrations/ai-augmented.svg',
  foundations: '/illustrations/foundations.svg',
};
