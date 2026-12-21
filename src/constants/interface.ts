interface IPalette {
  background: string;
  body: string;
  card: string;
  red: string;
  secondary: string;
  text: string;
}

interface IStory {
  id: string;
  kind: 'article' | 'image';
  topic: string;
  headline: string;
  title: string;
  date: string;
  author?: string;
  credit: string;
  caption?: string;
  url: string;
  body: string[];
  photo: number;
}

interface IEdition {
  images: IStory[];
  stories: IStory[];
}

type TRawStory = Omit<IStory, 'photo'>;

export { type IEdition, type IPalette, type IStory, type TRawStory };
