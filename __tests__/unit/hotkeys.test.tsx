import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { useTranslatorHotkeys } from '@/tool/hotkeys';
import type { BaseKey } from '@/tool';

function Harness({
  onSwitchBase,
  onCopyResult,
}: {
  onSwitchBase: (b: BaseKey) => void;
  onCopyResult: () => void;
}) {
  useTranslatorHotkeys({ onSwitchBase, onCopyResult });
  return <div data-testid="harness" />;
}

describe('useTranslatorHotkeys', () => {
  it('switches panels for T/B/H/O/D and copies for Y', () => {
    const onSwitchBase = vi.fn();
    const onCopyResult = vi.fn();
    render(<Harness onSwitchBase={onSwitchBase} onCopyResult={onCopyResult} />);

    for (const [key, base] of [
      ['t', 'text'],
      ['b', 'binary'],
      ['h', 'hex'],
      ['o', 'octal'],
      ['d', 'decimal'],
    ] as const) {
      window.dispatchEvent(new KeyboardEvent('keydown', { key }));
      expect(onSwitchBase).toHaveBeenCalledWith(base);
    }

    onSwitchBase.mockClear();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'y' }));
    expect(onCopyResult).toHaveBeenCalledTimes(1);
    expect(onSwitchBase).not.toHaveBeenCalled();
  });

  it('is case-insensitive for single-letter hotkeys', () => {
    const onSwitchBase = vi.fn();
    render(<Harness onSwitchBase={onSwitchBase} onCopyResult={vi.fn()} />);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'H' }));
    expect(onSwitchBase).toHaveBeenCalledWith('hex');
  });

  it('is ignored while focus is inside a text control', () => {
    const onSwitchBase = vi.fn();
    const onCopyResult = vi.fn();
    const { container } = render(
      <div>
        <textarea data-testid="ta" />
        <Harness onSwitchBase={onSwitchBase} onCopyResult={onCopyResult} />
      </div>
    );
    const ta = container.querySelector('textarea') as HTMLTextAreaElement;
    ta.focus();
    ta.dispatchEvent(new KeyboardEvent('keydown', { key: 'b', bubbles: true }));
    expect(onSwitchBase).not.toHaveBeenCalled();
  });

  it('is ignored when a modifier key is held', () => {
    const onSwitchBase = vi.fn();
    render(<Harness onSwitchBase={onSwitchBase} onCopyResult={vi.fn()} />);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'b', metaKey: true }));
    expect(onSwitchBase).not.toHaveBeenCalled();
  });
});
