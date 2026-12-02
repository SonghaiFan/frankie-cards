# Cards introduction maintenance

The current introduction is a researched editorial companion, not an embedded app demo. It has one real application screenshot at the opening, one primary app link and four text-led chapters. This supersedes the earlier interactive landing compositions from 2026-12-02.

## Owning files

- `build.py` assembles existing bilingual content, approved brand resources and family navigation, then calls `landing.redesign`.
- `landing.py` renders the current EN/中文 editorial main content and removes legacy demo scripts from the generated page. It preserves established metadata, app link, language routes and footer navigation.
- `landing.css` owns the current composition and light/dark/mobile/focus/reduced-motion treatment. Its generated URL uses a content hash.
- `RESEARCH.md` is the confirmed/inference/unknown ledger. Recheck the owning code and primary paper before changing related claims.
- `DESIGN.md` records rationale and actual verification.
- `ASSET-INVENTORY.md` records screenshot, icon and archived recording provenance.

The earlier `demo.js` and `recording.js` remain as historical design sources. They are not loaded or published as scripts by the current introduction. Do not reintroduce embedded question controls, galleries or GIF chapters without a new brief.

## Asset provenance

`site/assets/question-current.png` is copied to `media/question.png` and used for the single opening visual. It is a genuine 1468 × 1247 guest-mode Confidence Boost capture from the existing capture set; the editorial redesign does not imply that it was freshly recaptured. The crop enlarges the central question while retaining the real orange product background.

Other existing captures and the earlier actual-app `demo.gif` remain in the repository for reference. They are not displayed by this page. Preserve the original dates and the recording’s compressed/retimed caveat if those assets are reused elsewhere.

The approved double-card mark comes from `public/frankie-cards-logo.svg`; the app’s licensed Allo fonts are copied from `public/fonts/allo`. Existing favicon/apple-touch icons and the README banner used in social metadata remain unchanged. Brand-generation instructions are maintained in `docs/branding.md`; do not replace the approved logo with typed text or a newly drawn mark.

## Updating the story

The chapters depend on these owners:

- `src/types/ConversationGame.ts` and `src/data/topics/normalizeConversationGame.ts`: pack, category, question, audience and reverse-side schema.
- `src/i18n/locales/en.json` and `src/ai/openAiCompatible.ts`: the app’s Open/Bouba and Pierce/Kiki vocabulary.
- `src/components/GameController.tsx`: selection, mixing and closing-card placement.
- `src/App.tsx`: guest quick play and authenticated customization entry.
- `src/data/topics/SupabaseTopicRepository.ts`: saved-topic and publication states.
- `src/components/account/AiCardGeneratorDialog.tsx` and `src/ai/openAiCompatible.ts`: optional provider drafting.

The cited sound-shape paper studies sound/shape associations. It does not validate the app’s question labels, therapeutic effects or relationship outcomes. No founder motivation or overall 36-questions origin is established by this research.

## Build and review

```sh
python3 site/build.py
python3 -m http.server 8351 --directory _site --bind 127.0.0.1
```

Check `/` and `/zh/`, canonical/language links, app CTA, source references, local assets, historical anchors and keyboard focus. At 1440, 390 and 320px confirm no document overflow, readable Chinese line breaks, one `main img`, zero demo buttons and zero runtime scripts. Check dark and reduced-motion preferences. The public app remains separate from Pages; this introduction build never requires credentials or model calls.
