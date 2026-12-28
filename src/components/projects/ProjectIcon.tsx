import { projectIcons } from '../../data/projectIcons';

/** Icône décorative : le titre du projet est toujours écrit à côté. */
export function ProjectIcon({ projectId, large = false }: { projectId: string; large?: boolean }) {
  const Icon = projectIcons[projectId];
  if (!Icon) return null;
  return (
    <span data-icon aria-hidden="true" className={`project-icon ${large ? 'size-14' : 'size-11'}`}>
      <Icon size={large ? 28 : 22} strokeWidth={1.75} />
    </span>
  );
}
