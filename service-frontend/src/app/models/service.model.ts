export interface Task {
  id: number;
  name: string;
  duration: number;
  description: string;
  imageName: string;
}

export interface Service {
  id: number;
  name: string;
  description: string;
  img: string;
  tasks: Task[];
  category?: { name: string };
} 