# Cards: an editorial companion to the app

This dedicated Cards design follows the latest brief: the deployed app explains its own interaction. The introduction should add a researched story about the domain, design vocabulary and implementation, rather than reproduce an application inside the marketing page.

Research was completed first in [RESEARCH.md](RESEARCH.md). Confirmed code behaviour, editorial interpretation and unknown origins/outcomes are recorded separately.

## Composition

The opening has one primary app link and exactly one genuine application screenshot. The enlarged orange question screen is immersive enough to show what a card feels like; the approved double-card icon and Allo display type preserve the product identity. No additional illustration, screenshot gallery or decorative product reconstruction appears in the main content.

Four generously spaced chapters follow:

- **The pack is an authored structure.** The text explains actual metadata, audience context, categories and prompts. The four-word sequence is a reading aid derived from the schema, not an invented conversational theory.
- **Bouba/Kiki is borrowed vocabulary.** Two typographic definitions explain the app’s labels. A primary-study link and a nearby explicit boundary distinguish sound-shape evidence from the product’s metaphor for prompting.
- **A close is part of the sequence.** The chapter explains the actual handling of end cards and optional reverse-side content, with an implementation source link. The larger interpretation is labelled as an interpretation.
- **Reading, writing and drafting have different boundaries.** Guest built-in reading, authenticated private-topic saving, community review and optional provider drafting are described only as the audited code supports them.

The page is intentionally sparse. Its visual rhythm comes from display typography, long pauses between ideas, a consistent reading measure and quiet source notes. There are no embedded questions, energy filters, partner-rotation toys, screenshot selectors, GIF chapters or runtime scripts.

## Design system

Native CSS suits the existing static Python build. Design variance 6, motion intensity 2, visual density 2. Allo remains the display/brand face; readable system sans carries the research prose. Paper and near-black colours follow the system light/dark preference, while the genuine screenshot retains its source pixels. The sole primary action has a high-contrast solid fill in either theme.

The desktop opening is an asymmetrical split; mobile becomes a strict single column. Body copy has a controlled reading width. Display sizes, language-specific Chinese line length and header spacing are explicitly tuned at 1440, 390 and 320px. Only restrained hover feedback is used; reduced-motion preference removes transitions and smooth scrolling.

Existing EN and 中文 paths, canonical metadata, established brand assets, footer navigation and historical anchors are preserved. Changed CSS has a content hash. Previous recordings and their capture provenance remain in the repository but are not used by the introduction.

## Verified

- `python3 site/build.py`: English and Chinese canonical `_site` pages build.
- `git diff --check`: pass.
- Browser review: 1440px English desktop; 390px and 320px English mobile; 390px and 320px Chinese dark/reduced-motion mobile.
- Every checked state: exactly one `main img`, zero `main button`, zero scripts, zero horizontal document overflow and no broken loaded images.
- Mobile primary-action bottoms: 373px at English 390, 393px at English 320, 370px at Chinese 390 and 358px at Chinese 320, within an 844px viewport.
- Keyboard Tab exposes the skip link with a visible solid outline; the rest of the page uses ordinary anchors and document reading order.
- Local assets, CSS paths, unique IDs, preserved internal anchors and one H1 verified in both generated documents.

[Review images and metrics](../../visual-review/2026-12-02/cards-dedicated/) use the `editorial-` prefix. Lighthouse is unavailable; no score or measured Core Web Vitals are claimed. No app behaviour, model calls, account data, commits, pushes or deployment changed.
