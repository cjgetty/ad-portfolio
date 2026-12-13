import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;
export type Gallery = Project['data']['galleries'][number];
export type Media = Gallery['items'][number];

export async function getProjects() {
  return (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);
}

export function projectHref(project: Project) {
  return '/' + encodeURIComponent(project.data.slug);
}

export function projectNumber(project: Project) {
  return String(project.data.order).padStart(2, '0');
}
