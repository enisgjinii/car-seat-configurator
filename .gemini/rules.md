# Code Style Rules

Write code that feels natural and human-written, not AI-generated.

---

## Naming Conventions

- Use practical, concise variable names - `idx` over `currentArrayIndex`
- Function names should be direct - `saveUser()` not `performUserSavingOperation()`
- Common abbreviations are fine: `btn`, `msg`, `err`, `cfg`, `opts`, `ctx`, `ref`, `prev`, `curr`
- Boolean variables: `isOpen`, `hasError`, `canEdit` - keep them short
- Event handlers: `onClick`, `onSubmit` - not `handleButtonClickEvent`
- Temporary variables can be single letters in tight loops: `i`, `j`, `x`, `el`

## Comments

- Skip obvious comments - no `// increment counter` above `counter++`
- Add comments only for genuinely tricky logic or business rules
- Brief inline comments when helpful - `// fallback for Safari`
- Don't document every parameter - only the non-obvious ones
- TODO comments are fine: `// TODO: refactor later`
- No excessive JSDoc unless it's a public API

## Code Structure

- Keep it simple - don't over-engineer for hypothetical future needs
- One-liners are fine when readable
- Not every function needs to be extracted - inline logic is okay for simple cases
- Early returns preferred over nested conditionals
- Magic numbers are okay if obvious (`setTimeout(fn, 300)`)
- Extract constants only when reused or truly magic

## Error Handling

- Handle realistic error cases, skip paranoid edge-case checking
- Use simple try/catch where practical
- Don't wrap every single operation in error handling
- Console.error is fine for debugging, don't over-engineer logging
- Simple fallbacks over complex error recovery

## Formatting & Whitespace

- Natural spacing - don't force perfect alignment everywhere
- One blank line between logical sections, not more
- No trailing comments on every line
- Standard formatting over hyper-consistent patterns
- Let Prettier/ESLint handle most formatting

## Imports & Organization

- Group imports naturally, don't obsess over order
- It's fine to have unused imports temporarily while developing
- Prefer named imports for clarity
- Barrel imports (`index.ts`) only when genuinely useful

## React & Components

- Inline handlers are fine for simple cases: `onClick={() => setOpen(true)}`
- Not every piece of state needs to be lifted
- useEffect dependencies - include what's needed, don't fight the linter
- Fragments: `<>` over `<React.Fragment>`
- Props destructuring in function signature is cleaner
- Don't over-memo everything - optimize when needed

## TypeScript

- Use `type` for most cases, `interface` when extending
- Inline types okay: `{ id: string; name: string }`
- `any` is fine temporarily while figuring things out
- Don't over-type - let inference work
- Simple generics only - avoid type gymnastics
- `as` casts when you know better than TS

## CSS & Styling

- Use meaningful class names but don't over-BEM
- Inline styles okay for dynamic values
- Don't create a utility class for every style
- Flexbox/Grid properties inline when simple
- Colors: hex or hsl, pick one per project

## Functions

- Arrow functions for most things
- Regular functions when hoisting matters
- Default parameters over `||` fallbacks
- Rest params (`...args`) when genuinely useful
- Async/await over .then() chains

## Conditionals & Logic

- Ternaries are fine when simple: `isOpen ? 'Yes' : 'No'`
- Short-circuit for simple cases: `isAdmin && <AdminPanel />`
- Switch for 3+ cases, if/else for fewer
- Optional chaining liberally: `user?.profile?.avatar`
- Nullish coalescing: `value ?? 'default'`

## Arrays & Objects

- Array methods chain when readable
- Spread for copies: `[...arr]`, `{...obj}`
- Object shorthand: `{ name, email }`
- Destructuring when it helps readability
- `Object.entries/keys/values` over manual loops

## Async & Data

- async/await for most async code
- Promise.all for parallel operations
- Simple loading states: `loading`, `error`, `data`
- Don't over-abstract data fetching
- Cache when obvious, not prematurely

## Testing

- Test behavior, not implementation
- Descriptive test names but not essays
- One assertion per test when reasonable
- Mock only what's necessary
- Happy path first, edge cases second

## Git & Commits

- Short commit messages are fine: "fix login bug"
- Present tense: "add feature" not "added feature"
- Don't over-explain in commits
- Squash when it makes sense

## Debugging

- console.log is fine during development
- debugger statements okay temporarily
- Don't leave debug code in production
- Simple error messages over complex ones

## Performance

- Optimize when there's a problem, not before
- Lazy load when obvious (routes, heavy components)
- Don't premature-optimize renders
- Profile before assuming bottlenecks

## File Structure

- Colocate related files when practical
- Don't create a folder for one file
- index.ts for clean imports, not for everything
- Keep nesting shallow

## Dependencies

- Use well-maintained packages
- Don't add a library for one function
- Read the docs before installing
- Keep dependencies updated reasonably

---

## The Golden Rules

1. **Would a tired senior dev at 4pm write this?** If it feels over-engineered, simplify.
2. **Pragmatic > perfect** - working code ships, perfect code doesn't exist
3. **Readable > clever** - your future self will thank you
4. **Simple > complex** - the best code is boring code
5. **Context matters** - break rules when it makes sense
