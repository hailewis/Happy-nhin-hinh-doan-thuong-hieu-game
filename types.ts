export interface Theme {
  id: number;
  name: string;
  description: string;
}

export interface Level {
  id: number;
  themeId: number;
  originalImage: string;
  answer: string;
  isFavorite?: boolean;
}
