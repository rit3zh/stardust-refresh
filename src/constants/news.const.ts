import news from "@/data/nasa-news.json";
import { requireStory } from "@/utils/require-story.util";

import type { IEdition, IStory, TRawStory } from "./interface";
import { NEWS_PHOTOS } from "./news-photos.const";

const NEWS_STORIES: IStory[] = (news.stories as TRawStory[]).map(
  (story: TRawStory) => ({
    ...story,
    photo: NEWS_PHOTOS[story.id],
  }),
);
const NEWS_STORIES_BY_ID: ReadonlyMap<string, IStory> = new Map<string, IStory>(
  NEWS_STORIES.map((story) => [story.id, story]),
);
const NEWS_IMAGES: IStory[] = NEWS_STORIES.filter(
  (story) => story.kind === "image",
);
const NEWS_EDITIONS: IEdition[] = news.editions.map(
  (edition: { images: string[]; stories: string[] }) => ({
    images: edition.images.map((id) => requireStory(NEWS_STORIES_BY_ID, id)),
    stories: edition.stories.map((id) => requireStory(NEWS_STORIES_BY_ID, id)),
  }),
);

export { NEWS_EDITIONS, NEWS_IMAGES, NEWS_STORIES, NEWS_STORIES_BY_ID };
