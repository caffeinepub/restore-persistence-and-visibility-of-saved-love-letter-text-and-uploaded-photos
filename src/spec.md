# Specification

## Summary
**Goal:** Publish the user’s latest edited draft reliably by fixing domain/slug validation, adding a clear publish (“Go live”) flow, and ensuring saved content survives upgrades.

**Planned changes:**
- Fix slug/domain generation and validation so it always produces a 5–50 character slug using only lowercase letters, numbers, and hyphens; sanitize invalid input and fall back to a safe default when needed.
- Persist LoveLetter, Reasons, and Memories (including captions and blob references) in stable state with proper Motoko upgrade hooks so content remains after canister upgrades/redeployments.
- Add a “Go live”/“Publish” action in the hero area with confirmation, guidance to exit edit mode if applicable, and post-publish display of the live URL (from `window.location`) with a one-click copy-link action and English success/error toasts.

**User-visible outcome:** The user can publish their latest draft without slug/domain validation failures, see and copy the live link after publishing, and trust that their Love Letter, Reasons, and Memories remain intact after redeployments/upgrades.
