import '../styles/aurora.css';

/**
 * Aurora Borealis - 6 blend-mode layers + film grain.
 * IMPORTANT: no background-color here. The base #100e0b is set on <body> (global.css)
 * so that the screen/multiply blend modes composite against the page.
 */
export default function AuroraBackground() {
  return (
    <div className="aura-bg" aria-hidden="true">
      <div className="aura-layer aura-layer-1" />
      <div className="aura-layer aura-layer-2" />
      <div className="aura-layer aura-layer-3" />
      <div className="aura-layer aura-layer-4" />
      <div className="aura-layer aura-layer-5" />
      <div className="aura-layer aura-layer-6" />
      <div className="aura-dim" />
      <div className="aura-grain">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <filter id="lifenest-grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="4" stitchTiles="stitch" />
            <feColorMatrix
              type="matrix"
              values="0.181 0.608 0.061 0 0.075
                      0.181 0.608 0.061 0 0.075
                      0.181 0.608 0.061 0 0.075
                      0     0     0     1 0"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#lifenest-grain)" />
        </svg>
      </div>
    </div>
  );
}
