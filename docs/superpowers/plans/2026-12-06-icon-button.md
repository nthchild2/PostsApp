# IconButton Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An app-wide `IconButton`: an Icon in a 44pt tap target, labelled for screen readers, that shifts 3pt when pressed.

**Architecture:** `src/components/IconButton/IconButton.tsx` renders `Pressable` around `Icon` (`@/components/Icon`). Defaults, then `{...rest}`, then a merged `style`.

**Tech Stack:** React Native 0.88, React 19, TypeScript strict, RNTL 14, Jest.

**Spec:** `docs/superpowers/specs/2026-12-06-icon-button-design.md`

## Global Constraints

- Defaults, not locks: the caller's props and `style` win.
- Tokens for sizes and colours; 44 and 3 are named constants.
- Light tests.

## Review Focus

- A function `style` from the caller still gets the pressed state.
- `size="sm"` widens the hit slop so the target stays 44pt.

---

### Task 1: IconButton

**Files:** Create `src/components/IconButton/IconButton.tsx`, `index.ts`; Test `IconButton.test.tsx`.

**Interfaces:**
- Consumes: `Icon`, `IconName`, `IconProps` from `@/components/Icon`.
- Produces: `IconButton(props: IconButtonProps)`; `IconButtonProps = { icon: IconName; label: string; size?; color?; filled? } & Omit<ComponentPropsWithRef<typeof Pressable>, 'children'>`.

- [ ] **Step 1: Failing tests** (test theme mock, `useColorScheme` → light):
  - `'is a button named by its label that calls onPress'`: `getByRole('button', { name: 'Favorite' })`, `userEvent.press` → `onPress` called once
  - `'reaches 44pt with hit slop'`: default → `hitSlop` 10 each side; `size="sm"` → 14
  - `'shifts 3pt while pressed'`: `testOnly_pressed` → `toHaveStyle({ transform: [{ translateX: 3 }, { translateY: 3 }] })`
  - `'lets the caller override its defaults'`: `hitSlop={20}`, `style={{ marginTop: 8 }}` → both applied
- [ ] **Step 2:** `npx jest src/components/IconButton` → FAIL, module not found.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `npx jest src/components/IconButton`, then `npx tsc --noEmit && npx expo lint && npm test` → pass.
- [ ] **Step 5:** Commit "Add the IconButton component".
