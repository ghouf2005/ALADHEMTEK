export interface ServiceDto {
  id: number;
  name: string;
  description: string;
  categoryId: number;
  imageName?: string;
  returnedImg?: string;
  tasks?: any[];
}
