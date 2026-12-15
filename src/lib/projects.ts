import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;
export type ProjectSection = Project['data']['section'];
export type Gallery = Project['data']['galleries'][number];
export type Media = Gallery['items'][number];

export async function getProjects() {
  const projects = await getCollection('projects');
  const slugs = new Map<string, string>();
  const orders = new Map<string, string>();

  for (const project of projects) {
    const { id, data: { slug, order, section } } = project;
    const path = projectHref(project);
    const orderKey = `${section}:${order}`;
    const slugOwner = slugs.get(path);
    if (slugOwner !== undefined) {
      throw new Error(`Projects "${slugOwner}" and "${id}" share slug "${slug}". Use a unique slug for each project.`);
    }
    const orderOwner = orders.get(orderKey);
    if (orderOwner !== undefined) {
      throw new Error(`Projects "${orderOwner}" and "${id}" share order ${order} in ${section}. Use a unique order within each section.`);
    }
    slugs.set(path, id);
    orders.set(orderKey, id);
  }

  return projects.sort((a, b) => a.data.order - b.data.order);
}

export function projectIndexHref(section: ProjectSection) {
  return section === 'experiments' ? '/experiments/' : '/';
}

export function projectHref(project: Project) {
  return projectIndexHref(project.data.section) + encodeURIComponent(project.data.slug);
}

export function projectNumber(project: Project) {
  return String(project.data.order).padStart(2, '0');
}
