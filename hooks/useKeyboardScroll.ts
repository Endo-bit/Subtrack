import { useCallback, useRef } from 'react';
import { Platform, ScrollView } from 'react-native';

/**
 * Keeps a focused text field visible above the keyboard inside a ScrollView.
 *
 * Pass `ref` to the ScrollView and `onInputFocus` to every TextInput's `onFocus`. When a field
 * gains focus it is scrolled to just below the top of the visible area, so it stays clear of the
 * keyboard wherever it sits in the content. Pair with `automaticallyAdjustKeyboardInsets` on
 * full screens (so the end of the content can scroll above the keyboard) or with a
 * KeyboardAvoidingView around bottom sheets (so the sheet itself rises).
 */
export function useKeyboardScroll(topGap = 96) {
  const ref = useRef<ScrollView>(null);
  const onInputFocus = useCallback(
    (e: { currentTarget?: unknown }) => {
      const input = e?.currentTarget as
        | { measureLayout?: (rel: unknown, ok: (x: number, y: number) => void, fail?: () => void) => void }
        | undefined;
      // Wait for the keyboard (and any KeyboardAvoidingView) to settle before measuring.
      setTimeout(
        () => {
          const scroll = ref.current as (ScrollView & { getInnerViewRef?: () => unknown }) | null;
          const inner = scroll?.getInnerViewRef?.();
          if (!scroll || !inner || typeof input?.measureLayout !== 'function') return;
          try {
            input.measureLayout(
              inner,
              (_x, y) => scroll.scrollTo({ y: Math.max(0, y - topGap), animated: true }),
              () => {},
            );
          } catch {
            /* measuring is best effort */
          }
        },
        Platform.OS === 'ios' ? 300 : 150,
      );
    },
    [topGap],
  );
  return { ref, onInputFocus };
}
