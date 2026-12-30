import React, { useState, useLayoutEffect, useRef } from "react";
import { ConversationGame } from "../types/ConversationGame";
import {
  buildSyntheticGame,
  localizeSessionQuestions,
  type SessionQuestion,
} from "../utils/sessionLocalization";
import GameLanding from "./GameLanding";
import GameSettings from "./GameSettings";
import GamePlay from "./GamePlay";
import GameEnding from "./GameEnding";

// Game stages enum
enum GameStage {
  LANDING = "landing",
  SETTINGS = "settings",
  PLAYING = "playing",
  ENDING = "ending",
}

interface GameControllerProps {
  games: ConversationGame[];
  onExit: () => void;
  mode: "quick" | "custom";
  sessionEntryId?: string;
}

const getSessionSignature = (games: ConversationGame[]) => (
  games.map((game) => game.testID).join("|")
);

const prepareQuickQuestions = (game: ConversationGame): SessionQuestion[] => {
  const processedQuestions: SessionQuestion[] = [];

  game.questions.forEach((categoryData, categoryIndex) => {
    const categoryQuestions: SessionQuestion[] = categoryData.questions.map((question, questionIndex) => ({
      ...question,
      category: categoryData.category,
      categoryIndex,
      questionIndex,
      originGame: game.app.title,
      originGameId: game.testID,
    }));

    processedQuestions.push(...[...categoryQuestions].sort(() => Math.random() - 0.5));
  });

  const endQuestions = processedQuestions.filter((question) => question.type === "end");
  const nonEndQuestions = processedQuestions.filter((question) => question.type !== "end");
  return [...nonEndQuestions, ...endQuestions];
};

const GameController: React.FC<GameControllerProps> = ({ games, onExit, mode, sessionEntryId }) => {
  const [currentStage, setCurrentStage] = useState<GameStage>(() => {
    if (mode === "quick") return GameStage.PLAYING;
    if (games.length === 1) return GameStage.LANDING;
    return games.length > 1 ? GameStage.SETTINGS : GameStage.PLAYING;
  });
  const [syntheticGame, setSyntheticGame] = useState<ConversationGame | null>(() => (
    buildSyntheticGame(games)
  ));
  const [mixedQuestions, setMixedQuestions] = useState<SessionQuestion[]>(() => (
    mode === "quick" && games.length === 1 ? prepareQuickQuestions(games[0]) : []
  ));

  // Single Game specific state
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() => {
    const initialGame = buildSyntheticGame(games);
    return initialGame ? Object.keys(initialGame.theme.categories) : [];
  });
  const [questionPercentage, setQuestionPercentage] = useState(100);
  const [isChaosMode, setIsChaosMode] = useState(false);
  const sessionSignatureRef = useRef<string>(getSessionSignature(games));

  useLayoutEffect(() => {
    if (!games || games.length === 0) {
      console.error("No games provided to GameController");
      return;
    }

    const nextSignature = getSessionSignature(games);
    const nextSyntheticGame = buildSyntheticGame(games);
    if (!nextSyntheticGame) return;

    // Same pack(s), e.g. language switched mid-session: translate text in-place
    // without resetting stage, selections, shuffle order, or current card index.
    if (nextSignature === sessionSignatureRef.current) {
      setSyntheticGame(nextSyntheticGame);
      setMixedQuestions((prev) => localizeSessionQuestions(prev, nextSyntheticGame));
      return;
    }

    sessionSignatureRef.current = nextSignature;
    setSyntheticGame(nextSyntheticGame);
    setSelectedCategories(Object.keys(nextSyntheticGame.theme.categories));

    if (games.length === 1) {
      if (mode === "quick") {
        setMixedQuestions(prepareQuickQuestions(games[0]));
        setCurrentStage(GameStage.PLAYING);
      } else {
        setCurrentStage(GameStage.LANDING);
      }
      return;
    }

    setCurrentStage(GameStage.SETTINGS);
  }, [games, mode]);


  // Helper: Generate questions based on settings (Unified for Single & Multi)
  const generateQuestions = () => {
        if (!syntheticGame) return [];
        
        const game = syntheticGame;
        const categoryQuestions: any[] = [];

        game.questions
        .filter((categoryData: any) =>
            selectedCategories.includes(categoryData.category)
        )
        .forEach((categoryData: any) => {
            const questions = categoryData.questions.map(
            (question: any, qIndex: number) => ({
                ...question,
                categoryIndex: game.questions.findIndex(
                (cat: any) => cat.category === categoryData.category
                ),
                questionIndex: qIndex,
                category: categoryData.category,
            })
            );

            if (questions.length > 0) {
            categoryQuestions.push({
                category: categoryData.category,
                questions: questions,
            });
            }
        });

        // Calculate total questions to take
        const totalAvailableQuestions = categoryQuestions.reduce(
            (sum, catData) => sum + catData.questions.length,
            0
        );

        const totalQuestions = Math.round(
            (totalAvailableQuestions * questionPercentage) / 100
        );

        // Distribute questions proportionally across categories
        const questionsPerCategory = categoryQuestions.map((catData) => {
            const proportion = catData.questions.length / totalAvailableQuestions;
            const questionsForCategory = Math.round(proportion * totalQuestions);
            return {
                ...catData,
                targetCount: Math.max(1, questionsForCategory), // Ensure at least 1 question per category
            };
        });

        // Adjust for rounding differences (same logic as before)
        const actualTotal = questionsPerCategory.reduce(
            (sum, cat) => sum + cat.targetCount,
            0
        );
        if (actualTotal > totalQuestions) {
             const maxCategory = questionsPerCategory.reduce((max, cat) =>
                cat.targetCount > max.targetCount ? cat : max
            );
            maxCategory.targetCount -= actualTotal - totalQuestions;
        }

        // Randomly sample questions from each category
        const finalQuestions: any[] = [];
        questionsPerCategory.forEach((catData) => {
            const shuffledQuestions = [...catData.questions].sort(
                () => 0.5 - Math.random()
            );
            const selectedQuestions = shuffledQuestions.slice(0, catData.targetCount);
            finalQuestions.push(...selectedQuestions);
        });

        // CHAOS MODE LOGIC:
        let nonEndQuestions = finalQuestions.filter((q: any) => q.type !== "end");
        const endQuestions = finalQuestions.filter((q: any) => q.type === "end");

        if (isChaosMode) {
            // Global shuffle for non-end questions
             nonEndQuestions = nonEndQuestions.sort(() => 0.5 - Math.random());
        }

        return [...nonEndQuestions, ...endQuestions];
  };


  // Stage navigation handlers
  const handleStart = () => {
    setCurrentStage(GameStage.SETTINGS);
  };

  const handleBackToLanding = () => {
    if (games.length > 1) {
        // For Multi-Pack, "Back" from settings should exit to Home
        onExit(); 
    } else {
        // For Single Pack, "Back" goes to Landing
        setCurrentStage(GameStage.LANDING);
    }
  };

  const handleStartGame = () => {
     // Unified Logic: Generate questions based on settings
     const customQuestionSet = generateQuestions();
     setMixedQuestions(customQuestionSet);
     setCurrentStage(GameStage.PLAYING);
  };

  const handleGameComplete = () => {
    setCurrentStage(GameStage.ENDING);
  };

  const handleRestart = () => {
    if (mode === "quick") {
        setCurrentStage(GameStage.PLAYING);
    } else if (games.length === 1) {
        // Return to landing for single game
        setCurrentStage(GameStage.LANDING);
    } else {
        // Return to Settings for Multi-Pack
        setCurrentStage(GameStage.SETTINGS);
    }
  };

  if (!syntheticGame) return null;

  // Render current stage
  switch (currentStage) {
    case GameStage.LANDING:
      return <GameLanding game={syntheticGame} onStart={handleStart} onExit={onExit} />;

    case GameStage.SETTINGS:
      return (
        <GameSettings
          game={syntheticGame}
          selectedCategories={selectedCategories}
          onCategoryChange={setSelectedCategories}
          questionPercentage={questionPercentage}
          onPercentageChange={setQuestionPercentage}
          isChaosMode={isChaosMode}
          onChaosModeChange={setIsChaosMode}
          onStartGame={handleStartGame}
          onBack={handleBackToLanding}
        />
      );

    case GameStage.PLAYING:
      return (
        <GamePlay
          game={syntheticGame}
          questions={mixedQuestions}
          onExit={onExit}
          onComplete={handleGameComplete}
          sessionEntryId={sessionEntryId}
        />
      );

    case GameStage.ENDING:
      return (
        <GameEnding 
            game={syntheticGame} 
            onRestart={handleRestart} 
            onExit={onExit} 
        />
      );

    default:
      return null;
  }
};

export default GameController;
