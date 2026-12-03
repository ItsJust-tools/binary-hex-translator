import { useEffect } from 'react';
import type { BaseKey } from './types';

interface HotkeyHandlers {
  /** Switch the active input panel to the given base. */
  onSwitchBase: (base: BaseKey) => void;
  /** Copy the current result (bound to `Y`). */
  onCopyResult: () => void;
}

const BASE_HOTKEYS: Record<string, BaseKey> = {
  t: 'text',
  b: 'binary',
  h: 'hex',
  o: 'octal',
  d: 'decimal',
};

const isEditableTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
};

/**
 * Global keydown handler for the single-letter panel hotkeys (T/B/H/O/D) and
 * copy (Y). Letters only fire while focus is NOT inside a text control, so
 * typing in a panel is never intercepted. Modifier combinations (Ctrl/Cmd/Alt)
 * are ignored so browser and shell shortcuts keep working.
 */
export function useTranslatorHotkeys({ onSwitchBase, onCopyResult }: HotkeyHandlers): void {
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.repeat) return;
      const key = e.key.toLowerCase();
      if (isEditableTarget(e.target)) return;
      const base = BASE_HOTKEYS[key];
      if (base) {
        e.preventDefault();
        onSwitchBase(base);
        return;
      }
      if (key === 'y') {
        e.preventDefault();
        onCopyResult();
      }
    }
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onSwitchBase, onCopyResult]);
}
