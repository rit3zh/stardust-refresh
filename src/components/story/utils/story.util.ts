import { STORY_WORDS_PER_MINUTE } from "@/constants/components/story.const";
import type { IStory } from "@/constants/interface";
import { formatShortDate } from "@/utils/format-date.util";

const getStoryDetail = (story: IStory): string => {
  const words: number = story.body.join(" ").split(/\s+/).length;
  const minutes: number = Math.max(1, Math.round(words / STORY_WORDS_PER_MINUTE));
  return `${formatShortDate(story.date)} · ${minutes} min read`;
};

export { getStoryDetail };
