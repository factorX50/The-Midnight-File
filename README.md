# The Midnight File — Cinematic Night Shift Edition

A first-person browser detective game. Sit at a dim apartment desk and pick up case papers, telephone logs, records, photos and your notebook. Each new case is randomized locally in the browser, with five suspects and a unique evidence-backed conclusion.

## Run locally
Extract this ZIP. Open `index.html` in a modern browser; no installation or server needed.

## Update your GitHub Pages game
1. Extract the ZIP first. Do not upload only the ZIP.
2. In your existing The-Midnight-File GitHub repository, upload the contents of the extracted archive directly to the root: `index.html`, `style.css`, `cases.js`, `game.js`, `README.md` and the entire `assets` folder.
3. Commit the replacements to the same publishing branch (usually main).
4. Settings → Pages → Deploy from a branch → main → /(root), if not already configured.
5. Wait for deployment and refresh the published page.

## Cases
Eight original case templates: lakeside cabin murder, roadside motel disappearance, yacht sabotage, theater blackmail, mountain lodge suspicious death, gallery art theft, desert camping kidnapping, passenger ferry fraud. Each location includes its own records, story, roles, motive possibilities, generated times and identifiers. Names, culprit, evidence membership and row order change per case. Locations cycle in a shuffled order during the session.

## Controls
Click/tap the real-looking evidence pictured on the desk to lift up its readable document. Hover over the papers to identify them or toggle Show labels. On portrait phones, swipe sideways to access the entire desk. Use Put paper down or Escape to return to the desk. Start with the case report, cross-reference records using the registry, and submit the suspect plus three supporting record numbers. Notes persist during the current investigation. Optional synthetic rain audio is off by default.

All stories and locations are fictional. Scene photos and the static apartment desk artwork are original generated artwork. The evidence is accessed through interactive regions over the nine visible physical document groups; picking up a document opens the generated readable copy. The pictures are contextual, not decisive evidence. All eight case types use an evidence-intersection deduction mechanic, with setting-specific records. Because this is a client-side game, its solution can be inspected in browser developer tools; it is not secure multiplayer.


## Graphics overhaul
The room includes animated rain on the window, a softly breathing lamp glow, adjustable lighting, cinematic vignette, and real photographed objects that animate toward the reader and back to the desk. Different document types have their own paper surfaces, typography, and print styling. Reduced-motion preferences disable visual animations. The original eight randomized case types, records and verdict logic remain intact. This is a layered, photo-based browser game rather than a fully modeled 3D room.
