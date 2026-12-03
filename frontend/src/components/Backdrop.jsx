import { useState } from 'react';
import AuroraBackground from './AuroraBackground';
import SideRays from './SideRays';
import { usePrefs } from '../context/PrefsContext';

const hasWebGL2 = () => {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
};

/** Aurora (always, unless "minimal") + SideRays (full mode). Falls back to CSS glow without WebGL. */
export default function Backdrop() {
  const { prefs } = usePrefs();
  const [webgl] = useState(hasWebGL2);
  if (prefs.effects === 'minimal') return null;
  return (
    <>
      <AuroraBackground />
      {prefs.effects === 'full' && (
        <div className="rays-layer" aria-hidden="true">
          {webgl ? (
            <SideRays
              rayColor1="#42e695"
              rayColor2="#00e5ff"
              blend={0.55}
              origin="top-right"
              speed={1.2}
              intensity={1.15}
              spread={1.7}
              density={4}
              sharpness={0.4}
              falloff={1.9}
              glow={0.7}
              dust={0.12}
              followMouse
              mouseInfluence={0.35}
            />
          ) : (
            <div className="rays-fallback" />
          )}
        </div>
      )}
    </>
  );
}
