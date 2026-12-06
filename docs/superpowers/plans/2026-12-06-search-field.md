# Search Field Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An app-wide `SearchField` matching Brutal-Glass's Input, with a search icon and a clear (×) button.

**Architecture:** One component file over `TextInput`, `Icon` and `IconButton`; one new theme token.

**Tech Stack:** Expo SDK 58, React Native 0.88, React 19 (React Compiler), TypeScript strict.

**Spec:** `docs/superpowers/specs/2026-12-06-search-field-design.md`

## Global Constraints
- Components read only semantic tokens; defaults first, the caller's props after; imports through component indexes.
- No tests (deferred). Gate: `npx expo lint`, `npx tsc --noEmit`, `npm run tokens:check`.

## Review Focus
- Controlled field: × shows from `value`, and clearing calls `onChangeText('')` without touching internal state the caller doesn't read.
- Uncontrolled field: × appears as you type and clearing empties the native input.
- A caller's `onFocus`, `onBlur`, `onChangeText` and `ref` still fire and attach.
- `clearButtonProps.onPress` replaces the default clear; `containerProps.style` merges after the frame's style.
- Dark mode: lime ring on the dark trough, `primary` border is lime.

---

### Task 1: Focus token (done with the spec)
- `elevation.focus` in both mode files, the contract, the generated theme and THEMING.md.

### Task 2: SearchField
**Files:** create `src/components/SearchField/SearchField.tsx`, `index.ts`.
**Produces:** `SearchField(props: SearchFieldProps)`, `SearchFieldProps = { containerProps?: ComponentPropsWithRef<typeof View>; iconProps?: Partial<IconProps>; clearButtonProps?: Partial<IconButtonProps> } & ComponentPropsWithRef<typeof TextInput>`.
- [ ] Implement per the spec's Goals; merge the caller's `ref` with an internal one (React 19 callback ref).
- [ ] `npx expo lint`, `npx tsc --noEmit`: clean.
- [ ] Commit.
