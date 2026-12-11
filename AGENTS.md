# This is NOT the Next.js you know

This project uses Next.js 16 (App Router), React 19, Tailwind CSS v4, Motion 14 and Zod 4. These versions may have breaking changes: APIs, conventions, config files and file structure may differ from your training data. Before you write code against any of them:

- check the installed version in `package.json`
- read the matching docs: `node_modules/next/dist/docs/` (if present), nextjs.org/docs, tailwindcss.com/docs, motion.dev/docs, zod.dev

Heed deprecation notices. Tailwind v4 is configured in CSS (`@theme`), not in `tailwind.config.js`. Motion is imported from `motion/react`, not `framer-motion`.

## Application Building Context

Read the following files in order before implementing or making any architectural decision:

1. `context/project-overview.md`: product definition, goals, features, and scope
2. `context/architecture-context.md`: system structure, boundaries, storage model, and invariants
3. `context/ui-context.md`: theme, colors, typography, motion, and component conventions
4. `context/code-standards.md`: implementation rules and conventions
5. `context/ai-workflow-rules.md`: development workflow, scoping rules, and delivery approach
6. `context/progress-tracker.md`: current phase, completed work, open questions, and next steps

Then read the next unfinished spec in `context/feature-specs/`. Its dependencies and what it defers are in `context/roadmap.md`.

Source material (read it, never paraphrase it into new facts):
- `context/source/Prolinks_Project_Portfolio.pdf`: project copy
- `context/source/About_Prolinks_and_Team_Profiles.pdf`: company and team copy
- `context/design-templates/`: layout and style reference only

Update `context/progress-tracker.md` after each meaningful implementation change.

If implementation changes the architecture, scope, or standards documented in the context files, update the relevant file before continuing.

## Tool skills

No tool-specific agent skills are installed. For Motion, Lenis and Embla, read their official docs for the installed version before you use an API.
