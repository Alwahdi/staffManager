export interface Organization {
  id: string;
  slug: string;
  name: string;
  description: string;
  regions: string[];
}

export const ORGANIZATIONS: Organization[] = [
  { 
    id: "purehands", 
    slug: "purehands",
    name: "Pure Hands", 
    description: "Humanitarian Aid Organization",
    regions: ["West", "Northeast", "Southeast", "Midwest", "Southwest"]
  },
];

export function getOrganizationBySlug(slug: string): Organization | undefined {
  return ORGANIZATIONS.find(org => org.slug === slug);
}

export function getAllOrganizations(): Organization[] {
  return ORGANIZATIONS;
}
