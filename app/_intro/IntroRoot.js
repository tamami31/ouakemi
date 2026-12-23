'use client';

import { useEffect, useState } from 'react';

let played = false;

// data-intro が付いている間だけ globals.css のイントロが動く。
// 他のページから戻った時は繰り返さない。
export default function IntroRoot({ className, children }) {
  const [playing] = useState(() => !played);

  useEffect(() => {
    played = true;
  }, []);

  return (
    <div data-intro={playing || undefined} className={className}>
      {children}
    </div>
  );
}
