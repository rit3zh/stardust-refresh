import type { IStory } from "@/constants/interface";

const requireStory = <I extends string>(
  stories: ReadonlyMap<string, IStory>,
  id: I,
): IStory => {
  const story: IStory | undefined = stories.get(id);
  if (!story) throw new Error(`There is no story "${id}" in nasa-news.json`);
  return story;
};

export { requireStory };
