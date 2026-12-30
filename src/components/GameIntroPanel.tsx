import InstallHint from "./InstallHint";
import React from "react";
import { useTranslation } from "react-i18next";
import { motion, useReducedMotion } from "motion/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "../auth/AuthProvider";
import FrankieBrand from "./FrankieBrand";


interface GameIntroPanelProps {
  uiColor: string;
  onScrollToFirstPack?: () => void;
  onSwitchToCustom: () => void;
  handleClick: () => void;
}

const brandLayoutEase = [0.16, 1, 0.3, 1] as const;

const GameIntroPanel: React.FC<GameIntroPanelProps> = ({
  uiColor,
  onScrollToFirstPack,
  onSwitchToCustom,
  handleClick
}) => {
  const { t } = useTranslation();
  const { status } = useAuth();
  const reducedMotion = useReducedMotion();
  const authenticated = status === "authenticated";

  return (
    <div className="game-intro-panel relative flex h-auto w-full min-w-0 max-w-full flex-col justify-center text-center lg:ml-auto lg:h-[34rem] lg:w-full lg:text-right xl:w-[34rem]">
      <div className="game-intro-brand flex items-center justify-center lg:justify-end mb-8 sm:mb-12">
        <motion.h1
          layoutId="frankcards-brand"
          className="min-w-0 max-w-full cursor-pointer whitespace-normal break-words text-4xl sm:text-5xl md:text-6xl xl:text-7xl font-black tracking-tight leading-none transition-colors duration-700"
          style={{ color: uiColor }}
          onClick={handleClick}
          whileTap={{ scale: 0.98 }}
          transition={{ layout: { duration: reducedMotion ? 0 : 0.82, ease: brandLayoutEase } }}
          aria-label="Frankie Cards"
        >
          <FrankieBrand />
        </motion.h1>
      </div>
      <div className="game-intro-description-group">
        <p
          className="game-intro-description ml-auto max-w-full whitespace-normal break-words text-base sm:text-lg md:text-xl text-intimate font-light mb-8 sm:mb-12 leading-relaxed transition-colors duration-700 lg:max-w-[44ch]"
          style={{ color: uiColor }}
        >
          {t("quickMode.description")}
        </p>
        {onScrollToFirstPack ? (
          <motion.button
            type="button"
            aria-label={t("quickMode.cta")}
            className="game-intro-scroll-icon pointer-events-auto cursor-pointer border-0 bg-transparent p-0"
            animate={reducedMotion ? undefined : { y: [0, 5, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            style={{ color: uiColor }}
            onClick={onScrollToFirstPack}
          >
            <FontAwesomeIcon icon={faChevronDown} />
          </motion.button>
        ) : (
          <motion.span
            aria-hidden="true"
            className="game-intro-scroll-icon"
            animate={reducedMotion ? undefined : { y: [0, 5, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            style={{ color: uiColor }}
          >
            <FontAwesomeIcon icon={faChevronDown} />
          </motion.span>
        )}
      </div>

      <div className="game-intro-actions flex flex-col items-center lg:items-end gap-4">
        <button
          type="button"
          className="material-control theme-primary-control px-8 py-3 rounded-full font-bold hover:scale-105 transition-transform"
          onClick={onSwitchToCustom}
          disabled={status === "loading"}
        >
          {t(authenticated ? "quickMode.switchToCustom" : "account.joinFrankCards")}
        </button>
        <p
          className="custom-mode-unlock-hint"
          style={{ color: uiColor }}
        >
          {t(authenticated ? "quickMode.customModeHint" : "account.joinFrankCardsHint")}
        </p>
        <InstallHint />
      </div>
    </div>
  );
};


export default GameIntroPanel;
