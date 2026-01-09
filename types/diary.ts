export interface DiaryDto {
  id: string;
  userId: number;
  title: string;
  content: string;
  mood?: number;
  weather?: string;
  create_time: string;
  updated_time: string;
}
