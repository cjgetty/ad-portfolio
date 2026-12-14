import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;
export type Gallery = Project['data']['galleries'][number];
export type Media = Gallery['items'][number];

export async function getProjects() {
  const projects = await getCollection('projects');
  const slugs = new Map<string, string>();
  const orders = new Map<number, string>();

  for (const { id, data: { slug, order } } of projects) {
    const slugOwner = slugs.get(slug);
    if (slugOwner !== undefined) {
      throw new Error(`Projects "${slugOwner}" and "${id}" share slug "${slug}". Use a unique slug for each project.`);
    }
    const orderOwner = orders.get(order);
    if (orderOwner !== undefined) {
      throw new Error(`Projects "${orderOwner}" and "${id}" share order ${order}. Use a unique order for each project.`);
    }
    slugs.set(slug, id);
    orders.set(order, id);
  }

  return projects.sort((a, b) => a.data.order - b.data.order);
}

export function projectHref(project: Project) {
  return '/' + encodeURIComponent(project.data.slug);
}

export function projectNumber(project: Project) {
  return String(project.data.order).padStart(2, '0');
}
