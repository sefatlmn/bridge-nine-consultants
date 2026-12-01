---
target: Bridge Nine Consultants website
total_score: 30
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 2
timestamp: 2026-12-01T01-02-43Z
slug: artifacts-bridge-nine-src-app-tsx
---
# Bridge Nine independent UI audit

Method: dual-agent (A: independent-design-review · B: independent-ui-evidence).
The reviewers were isolated from each other's findings. This is a designer-style
AI review, not an external human review.

## Design specificity

The Belgian-to-Austrian first-week simulation is specific and useful. Its
approved palette and typography are coherent. Promotional composition and
unnecessary decorative treatments sometimes compete with the learning task.
Refine the site rather than replace its visual identity.

## Design health

| Nielsen heuristic | Score | Evidence |
|---|---:|---|
| System status | 3/4 | Visible but crowded mobile progress |
| Real-world language | 4/4 | Specific audience and workplace situations |
| User control | 3/4 | Exit/confirmation paths; intentional answer locking |
| Consistency | 3/4 | Coherent shared system; weaker mobile composition |
| Error prevention | 4/4 | Explicit selection, tip-cost and exit safeguards |
| Recognition over recall | 3/4 | Useful labels; repetitive setup |
| Efficiency | 2/4 | Long introductions delay action |
| Visual restraint | 3/4 | Oversized headings and ornamental labels |
| Error recovery | 2/4 | Explanatory feedback; whole-run retry |
| Help and documentation | 3/4 | Substantial but sometimes slow to scan |
| Total | 30/40 | Good foundation; meaningful refinement needed |

These are qualitative review scores, not accessibility certification.

## Strengths

- Specific seven-decision premise and practical guidance.
- Coherent warm palette, approved typography, shared controls.
- Cultural caveats and clear scoring safeguards.

## Priority issues

1. P1: Home hero headline occupies five oversized desktop lines. Reduce scale
   and improve text/image balance so the premise and action are visible sooner.
2. P1: Mobile navigation and game orientation consume too much vertical space.
   Compact related status information and bring the start action forward while
   preserving rules and contextual content.
3. P2: Remove purely decorative stamp, vertical index, moodboard slogan and
   redundant all-caps pre-headings. Keep useful question/day/framework metadata.
4. P2: Reduce repetitive card treatment and improve long-form text hierarchy and
   measure on Living and Approach. Preserve research and caveats.
5. P2: Add a home main landmark, meaningful progress semantics and accessible
   current-day state. Avoid blanket page overflow clipping.

## Persona red flags

- First-timer: repeated framing slows the transition into the exercise.
- Mobile: wrapped navigation and stacked orientation displace the task.
- Accessibility: generic progress containers and color-only current-day styling
  need semantic improvement; static screenshots cannot verify keyboard states.

## Minor observations

The Vienna illustration is relevant product character and should be retained
unless the user chooses simplification. Locked answers and no skipping are
intentional game rules, not defects to remove during visual cleanup.

## Evidence

The independent deterministic scan of artifacts/bridge-nine/src returned zero
findings. Browser screenshots covered full desktop home, mobile Living,
desktop Approach, and mobile game welcome. Interactions beyond screenshots were
source-inferred rather than browser-tested in this audit. Prior interactive
testing is not presented as a new audit pass.

## Approved scope

The user chose all five fixes and retaining the Vienna illustration while
removing the surrounding decoration.

## Implementation outcome

- Reduced hero typography and improved the text/illustration balance.
- Replaced wrapped mobile navigation with a shared collapsible menu.
- Removed the stamp, vertical index, moodboard slogan and redundant pre-headings.
- Moved the welcome action forward; retained scoring rules in view and preserved
  longer scenario/progress explanations behind shared disclosure controls.
- Replaced repeated guide/model cards with quieter article sections and clearer
  reading hierarchy.
- Added a home main landmark, progressbar completion semantics and current-step
  weekday state; removed page-wide overflow clipping.

Verification: website typecheck and deterministic UI scan passed. Desktop home
and Approach plus mobile home, Living and game welcome were visually reviewed
with no browser errors. Source assertions confirmed that all question/guide data
and the Vienna illustration were unchanged. Interactive game behavior was not
retested in this visual-only pass. The baseline score above was not re-scored.
