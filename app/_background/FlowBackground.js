'use client';

import { useEffect, useRef } from 'react';
import { createBackgroundRenderer } from './renderer';

export default function FlowBackground() {
  const hostRef = useRef(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let renderer = null;

    // 「視差効果を減らす」設定の間は動かさず、CSS の静止画だけを見せる
    const sync = () => {
      if (!reducedMotion.matches) {
        renderer ??= createBackgroundRenderer(hostRef.current);
      }
      renderer?.setActive(!reducedMotion.matches);
    };

    sync();
    reducedMotion.addEventListener('change', sync);
    return () => {
      reducedMotion.removeEventListener('change', sync);
      renderer?.destroy();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="fixed inset-x-0 top-0 h-lvh -z-10 pointer-events-none"
    />
  );
}
