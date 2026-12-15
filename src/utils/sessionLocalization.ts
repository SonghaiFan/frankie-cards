import type { Category, ConversationGame, Question } from "../types/ConversationGame";

export interface SessionQuestion extends Question {
  category: string;
  categoryIndex: number;
  originGame?: string;
  originGameId?: string;
  questionIndex: number;
}

/**
 * Remaps selected packs to their localized equivalents by matching testID.
 * Packs that do not exist in the target catalog (e.g. single-language
 * community/personal topics) are preserved as-is.
 */
export const remapSelectedGames = (
  selectedGames: ConversationGame[],
  localizedCatalog: ConversationGame[],
): ConversationGame[] => {
  if (selectedGames.length === 0) return selectedGames;

  const byId = new Map(localizedCatalog.map((game) => [game.testID, game]));
  let changed = false;

  const next = selectedGames.map((game) => {
    const replacement = byId.get(game.testID);
    if (replacement && replacement !== game) {
      changed = true;
      return replacement;
    }
    return game;
  });

  return changed ? next : selectedGames;
};

/**
 * Builds the single-pack or merged multi-pack synthetic ConversationGame
 * used across GameLanding, GameSettings, GamePlay, and GameEnding.
 */
export const buildSyntheticGame = (games: ConversationGame[]): ConversationGame | null => {
  if (games.length === 0) return null;
  if (games.length === 1) return games[0];

  const mergedCategories: Record<string, Category> = {};
  const mergedQuestions: { category: string; questions: SessionQuestion[] }[] = [];

  games.forEach((game) => {
    Object.entries(game.theme.categories).forEach(([key, category]) => {
      const uniqueKey = `${game.testID}_${key}`;
      mergedCategories[uniqueKey] = {
        ...category,
        name: `${category.name.length > 15 ? `${category.name.substring(0, 12)}...` : category.name} (${game.app.title})`,
        originGame: game.app.title,
      };
    });

    game.questions.forEach((qGroup, catIndex) => {
      const uniqueKey = `${game.testID}_${qGroup.category}`;
      const questionsWithMeta: SessionQuestion[] = qGroup.questions.map((question, questionIndex) => ({
        ...question,
        category: uniqueKey,
        categoryIndex: catIndex,
        originGame: game.app.title,
        originGameId: game.testID,
        questionIndex,
      }));

      mergedQuestions.push({
        category: uniqueKey,
        questions: questionsWithMeta,
      });
    });
  });

  return {
    testID: "mixed-session",
    app: {
      title: "Mixed Session",
      subtitle: `${games.length} Packs Combined`,
      language: games[0].app.language,
      type: "normal",
      playerGroup: games[0].app.playerGroup,
    },
    ui: games[0].ui,
    theme: {
      categories: mergedCategories,
    },
    questions: mergedQuestions,
  };
};

/**
 * Translates an active shuffled/ordered question deck in-place when the
 * underlying games switch language, preserving exact card order and progress.
 */
export const localizeSessionQuestions = (
  existingQuestions: SessionQuestion[],
  syntheticGame: ConversationGame,
): SessionQuestion[] => {
  if (existingQuestions.length === 0) return existingQuestions;

  const categoryMap = new Map<string, { categoryIndex: number; questions: Question[] }>();
  syntheticGame.questions.forEach((group, categoryIndex) => {
    categoryMap.set(group.category, { categoryIndex, questions: group.questions });
  });

  return existingQuestions.map((existing) => {
    const group = categoryMap.get(existing.category);
    const localized = group?.questions[existing.questionIndex];
    if (!localized) return existing;

    const localizedCategory = syntheticGame.theme.categories[existing.category];
    return {
      ...existing,
      ...localized,
      category: existing.category,
      categoryIndex: group.categoryIndex,
      questionIndex: existing.questionIndex,
      originGame: localizedCategory?.originGame ?? syntheticGame.app.title,
    };
  });
};
