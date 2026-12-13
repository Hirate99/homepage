import { type CSSProperties, useId } from 'react';

import styles from './proof-landscape.module.css';

// Each arrow of the diagram draws in turn: f, then g, then g ∘ f.
const step = (i: number) => ({ '--i': i }) as CSSProperties;

// One diagram in the two landscapes of the homepage. The direct route
// along the arc is the composite of the two arrows below it.
export function ProofLandscape({ night }: { night: boolean }) {
  const id = useId();
  const sky = night
    ? ['#071725', '#29556a', '#dd9b77']
    : ['#73b0b6', '#f9deac', '#ff9255'];
  const ink = night ? '#d5e4db' : '#133c41';
  const light = night ? '#ffd190' : '#ffe9ad';
  const steel = night ? '#071828' : '#204247';
  const cars = [0, 1, 2, 3];
  return (
    <div className="relative">
      <svg
        viewBox="0 0 800 440"
        fill="none"
        aria-hidden="true"
        className="block h-auto w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={id + 'sky'} x2="0" y2="1">
            <stop stopColor={sky[0]} />
            <stop offset=".64" stopColor={sky[1]} />
            <stop offset="1" stopColor={sky[2]} />
          </linearGradient>
          <pattern
            id={id + 'grid'}
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path d="M40 0H0V40" stroke={ink} strokeOpacity=".17" />
          </pattern>
          <pattern
            id={id + 'truss'}
            width="90"
            height="66"
            patternUnits="userSpaceOnUse"
          >
            <path d="M0 0L45 64 90 0M0 64H90" stroke={steel} strokeWidth="4" />
            <path
              d="M0 64L45 0 90 64M45 0V64"
              stroke={steel}
              strokeWidth="1.3"
            />
          </pattern>
        </defs>
        <rect width="800" height="440" fill={`url(#${id}sky)`} />
        <rect width="800" height="440" fill={`url(#${id}grid)`} />
        <circle cx="575" cy="264" r="56" fill={night ? '#fff1cd' : '#fd6b3e'} />
        <g stroke={ink} strokeWidth="1" opacity=".46">
          <path
            d="M0 177H800M140 0V300M400 0V300M660 0V300"
            strokeDasharray="3 6"
          />
          <circle cx="575" cy="264" r="66" />
          <path d="M22 28h12m-6-6v12m738-6h12m-6-6v12M22 412h12m-6-6v12m738-6h12m-6-6v12" />
        </g>
        <g stroke={ink} strokeWidth="1.8">
          {[
            ['M180 177H360', 'M346 170 360 177 346 184'],
            ['M440 177H620', 'M606 170 620 177 606 184'],
            ['M163 146Q400 -8 637 146', 'M628.8 132.2 637 146 621 144.2'],
          ].map(([line, head], i) => (
            <g key={line} style={step(i)}>
              <path
                data-draw
                d={line}
                pathLength={1}
                className={styles.arrow}
              />
              <path
                data-draw
                d={head}
                strokeWidth="2"
                className={styles.appear}
              />
            </g>
          ))}
        </g>
        <g
          fill={ink}
          fontFamily="Georgia, 'Times New Roman', serif"
          fontStyle="italic"
          textAnchor="middle"
          fontSize="56"
        >
          <text x="140" y="194">
            P
          </text>
          <text x="400" y="194">
            Q
          </text>
          <text x="660" y="194">
            R
          </text>
          <g fontSize="32">
            {[
              [270, 153, 'f'],
              [530, 153, 'g'],
              [400, 51, 'g ∘ f'],
            ].map(([x, y, label], i) => (
              <text
                key={label}
                data-draw
                x={x}
                y={y}
                style={step(i)}
                className={styles.appear}
              >
                {label}
              </text>
            ))}
          </g>
        </g>
        <path
          stroke={light}
          strokeWidth="2"
          opacity=".57"
          d="M0 239h160m-40 5h108m258 8h136m-84 9h192M24 279h390m190-45h196"
        />
        <path
          fill={night ? '#375364' : '#bb9778'}
          d="M0 242l68 22 53-4 49 18 72-13 84 11 61-28 35 8 28-3 74 28 71-9 52 9 93-28 60-6v109H0Z"
        />
        <path
          fill={night ? '#193646' : '#66807a'}
          d="M0 262l105 8 85 23 68 2 77-16 45 10 129 9 79 4 95-21 55-5 62-12v61H0Z"
        />
        <rect
          y="316"
          width="800"
          height="124"
          fill={night ? '#193846' : '#80a5a2'}
        />
        <path
          d="M0 310h800"
          stroke={steel}
          strokeWidth="22"
          strokeDasharray="18 2 5 2 6 1 28 3 9 1"
          opacity=".75"
        />
        <path
          stroke={light}
          strokeWidth="2.5"
          opacity=".72"
          d="M520 325h97m-77 5h85m-104 9h78m-53 5h102m-82 9h46m-82 5h71m-56 16h100m-117 12h69m-40 21h66m-121 4h97m-47 10h34"
        />
        <g transform="translate(0 356) rotate(-3)" fill={steel}>
          <rect width="820" height="66" fill={`url(#${id}truss)`} />
          <path d="M0 -9h820V3H0ZM0 61h820v6H0ZM62 67h29v65H62Zm315 0h29v65h-29Zm315 0h29v65h-29Z" />
          <path d="M0 -18h820M0 -14h820" stroke={steel} />
          {[45, 205, 365, 525, 685].map((x) => (
            <g key={x} transform={`translate(${x} -8)`} stroke={steel}>
              <path d="M0 0V-92m-9 8h44" strokeWidth="3" />
              <path
                d="M0 -65l30 -19m-190 1q80 20 160 0M-160 -64h320"
                fill="none"
              />
            </g>
          ))}
          <g transform="translate(156 -47)">
            <g data-train className={styles.train}>
              <g className="motion-safe:transition-transform motion-safe:duration-1000 motion-safe:group-focus-within:translate-x-16 motion-safe:group-hover:translate-x-16">
                {cars.map((i) => (
                  <g key={i} transform={`translate(${i * 98} 0)`}>
                    <rect width="96" height="35" rx="5" />
                    <path d="M14 0v-4h28v4m15 0v-4h20v4M0 28h98v4H0" />
                    <path
                      stroke={light}
                      strokeWidth="11"
                      strokeDasharray="9 4"
                      d="M6 13H91"
                    />
                    <path
                      stroke={night ? '#80bcca' : '#f7924a'}
                      strokeWidth="3"
                      d="M0 25H96"
                    />
                  </g>
                ))}
                <path d="M381 0h8l13 24v9h-20Z" />
                <circle cx="400" cy="25" r="2" fill={light} />
              </g>
            </g>
          </g>
        </g>
      </svg>
      {/* Grain sits on its own layer, so the moving train never repaints it. */}
      <svg
        viewBox="0 0 800 440"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[.14] mix-blend-overlay"
      >
        <filter id={id + 'grain'}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".68"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="800" height="440" filter={`url(#${id}grain)`} />
      </svg>
    </div>
  );
}
