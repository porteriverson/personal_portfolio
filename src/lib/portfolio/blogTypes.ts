export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  projectIds: number[];
  body: string;
  sourceUrl: string;
}
