import type { TopicLanguage, TopicListOptions, TopicRecord } from "../../types/Topic";
import { isSupabaseConfigured } from "../supabase/client";
import { builtInTopicRepository } from "./BuiltInTopicRepository";

const communityPromiseCache = new Map<TopicLanguage, Promise<TopicRecord[]>>();
const communityResolvedCache = new Map<TopicLanguage, TopicRecord[]>();

export const getCachedBuiltInTopics = (language: TopicLanguage = "en"): TopicRecord[] | null => (
  builtInTopicRepository.getCached(language)
);

export const listBuiltInTopics = (options: TopicListOptions = {}): Promise<TopicRecord[]> => (
  builtInTopicRepository.list(options)
);

export const prefetchBuiltInTopics = (language: TopicLanguage): void => {
  if (builtInTopicRepository.getCached(language)) return;
  void builtInTopicRepository.list({ language }).catch(() => undefined);
};

export const getCachedCommunityTopics = (language: TopicLanguage = "en"): TopicRecord[] | null => {
  if (!isSupabaseConfigured()) return [];
  return communityResolvedCache.get(language) ?? null;
};

export const listCommunityTopics = async (options: TopicListOptions = {}): Promise<TopicRecord[]> => {
  if (!isSupabaseConfigured()) return [];
  const language = options.language ?? "en";
  const cached = communityPromiseCache.get(language);
  if (cached) return cached;

  if (!navigator.onLine) return [];

  const request = import("./SupabaseTopicRepository")
    .then(({ createUserTopicRepository }) => createUserTopicRepository().list({ ...options, language, scope: "available" }))
    .then((topics) => {
      communityResolvedCache.set(language, topics);
      return topics;
    })
    .catch((error) => {
      communityPromiseCache.delete(language);
      console.warn("Community topics are temporarily unavailable.", error);
      return [] as TopicRecord[];
    });

  communityPromiseCache.set(language, request);
  return request;
};

export const clearAvailableTopicsCache = (language?: TopicListOptions["language"]): void => {
  builtInTopicRepository.clearCache(language);
  if (language) {
    communityPromiseCache.delete(language);
    communityResolvedCache.delete(language);
  } else {
    communityPromiseCache.clear();
    communityResolvedCache.clear();
  }
};
