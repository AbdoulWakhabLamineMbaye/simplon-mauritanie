import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useSaveShortcut } from "@/lib/use-save-shortcut";

function press(init: KeyboardEventInit): boolean {
  return window.dispatchEvent(
    new KeyboardEvent("keydown", { key: "s", cancelable: true, ...init }),
  );
}

describe("useSaveShortcut", () => {
  it("intercepte Ctrl+S et Cmd+S sans laisser passer l'action du navigateur", () => {
    const onSave = vi.fn();
    const { unmount } = renderHook(() => useSaveShortcut(onSave));

    // dispatchEvent renvoie false quand preventDefault a été appelé.
    expect(press({ ctrlKey: true })).toBe(false);
    expect(onSave).toHaveBeenCalledTimes(1);

    expect(press({ metaKey: true })).toBe(false);
    expect(onSave).toHaveBeenCalledTimes(2);

    // Ni la lettre seule, ni les autres combinaisons ne déclenchent la sauvegarde.
    expect(press({})).toBe(true);
    expect(press({ ctrlKey: true, altKey: true })).toBe(true);
    expect(
      window.dispatchEvent(
        new KeyboardEvent("keydown", { key: "p", ctrlKey: true, cancelable: true }),
      ),
    ).toBe(true);
    expect(onSave).toHaveBeenCalledTimes(2);

    unmount();
    press({ ctrlKey: true });
    expect(onSave).toHaveBeenCalledTimes(2);
  });

  it("ignore les répétitions de touche et la composition IME", () => {
    const onSave = vi.fn();
    renderHook(() => useSaveShortcut(onSave));

    press({ ctrlKey: true, repeat: true });
    press({ ctrlKey: true, isComposing: true });

    expect(onSave).not.toHaveBeenCalled();
  });

  it("appelle toujours la dernière sauvegarde fournie", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = renderHook(({ save }) => useSaveShortcut(save), {
      initialProps: { save: first },
    });

    rerender({ save: second });
    press({ ctrlKey: true });

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });
});
