import { AppWindow, Bug, Camera, Car, ClockCheck, GraduationCap, HardDrive, KeySquare, ListChecks, NotebookPen, Palette, Radar, Scale, ScrollText, Stamp, Swords, type LucideIcon } from 'lucide-react';

/** Une icône par projet : elle dit de quoi il parle. Le test de catalogue vérifie qu'aucun projet n'est oublié. */
export const projectIcons: Record<string, LucideIcon> = {
  cypki: KeySquare,
  'orchestrateur-pki': Stamp,
  'labo-soc-wazuh': Radar,
  'pentest-dvwa-metasploitable': Bug,
  'analyse-risques-ebios': Scale,
  'mini-cyber-range': Swords,
  'gestion-scolaire': GraduationCap,
  'scripts-sysadmin': ScrollText,
  'infra-virtualisation': HardDrive,
  'notes-personnelles': NotebookPen,
  quizy: ListChecks,
  'discovery-of-css': Palette,
  theportfolio: AppWindow,
  smartmaterio: Camera,
  ecopoint: ClockCheck,
  'site-voitures': Car,
};
