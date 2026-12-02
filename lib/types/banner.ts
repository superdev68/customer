export interface IBanner {
  id: number;
  title: string;
  description?: string;
  imageUrl: string;
  linkUrl?: string;
  active?: boolean;
  displayOrder?: number;
}
