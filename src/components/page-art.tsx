/** One drawing for each page header, with the colour behind it. */
export const pageArt = {
  bag: {
    bg: "#ffe69b",
    drawing: (
      <>
        <path fill="none" d="M56 62V46a24 24 0 0 1 48 0v16" />
        <path fill="#f02d78" d="M34 58h92l10 84H24Z" />
        <path fill="none" stroke="#fff" d="M58 92q22 24 44 0" />
      </>
    ),
  },
  card: {
    bg: "#ffe69b",
    drawing: (
      <>
        <g transform="rotate(-8 80 84)">
          <rect fill="#8515a8" x="16" y="40" width="128" height="86" rx="12" />
          <path fill="#39242d" d="M16 60h128v16H16Z" />
          <rect fill="#ffb800" x="32" y="92" width="30" height="18" rx="4" />
          <path fill="none" stroke="#fff" d="M100 106h26" />
        </g>
      </>
    ),
  },
  receipt: {
    bg: "#ddf0c8",
    drawing: (
      <>
        <path fill="#fff" d="M40 18h80v124l-13-10-13 10-14-10-13 10-14-10-13 10Z" />
        <path fill="none" d="M58 92h44M58 110h28" />
        <circle fill="#16852b" cx="80" cy="54" r="21" />
        <path fill="none" stroke="#fff" d="m70 54 8 8 13-15" />
      </>
    ),
  },
  coins: {
    bg: "#ffe69b",
    drawing: (
      <>
        <rect fill="#16852b" x="14" y="42" width="116" height="70" rx="8" />
        <circle fill="#fff" cx="72" cy="77" r="19" />
        <path fill="none" d="M28 58h8M108 96h8" />
        <circle fill="#ffb800" cx="118" cy="114" r="28" />
        <path fill="none" d="M109 127v-26l18 26v-26M103 111h30M103 118h30" strokeWidth="4" />
      </>
    ),
  },
  pin: {
    bg: "#ffd0e0",
    drawing: (
      <>
        <path fill="#fff" d="m12 112 40-16 56 16 40-16v36l-40 16-56-16-40 16Z" />
        <path fill="none" d="M52 96v36M108 112v36" />
        <path fill="#f02d78" d="M80 118C58 90 46 74 46 54a34 34 0 0 1 68 0c0 20-12 36-34 64Z" />
        <circle fill="#fff" cx="80" cy="54" r="13" />
      </>
    ),
  },
  scooter: {
    bg: "#ddf0c8",
    drawing: (
      <>
        <rect fill="#ffb800" x="14" y="42" width="52" height="44" rx="6" />
        <path fill="none" d="M30 64q10 10 20 0" />
        <path fill="#f02d78" d="M12 92h56q6 0 8 7l3 9h19l12-58h12l10 50q-16 2-21 22H56a22 22 0 0 0-44-2Z" />
        <path fill="none" d="M110 50l-3-14h-15" />
        <circle fill="#fff" cx="36" cy="124" r="17" />
        <circle fill="#fff" cx="126" cy="124" r="17" />
        <circle cx="36" cy="124" r="5" fill="#39242d" stroke="none" />
        <circle cx="126" cy="124" r="5" fill="#39242d" stroke="none" />
      </>
    ),
  },
  question: {
    bg: "#ffe69b",
    drawing: (
      <>
        <path fill="#ffb800" d="M32 22h96a14 14 0 0 1 14 14v66a14 14 0 0 1-14 14H78l-30 26v-26H32a14 14 0 0 1-14-14V36a14 14 0 0 1 14-14Z" />
        <path fill="none" strokeWidth="9" d="M64 54q2-15 17-15t16 14q0 9-9 14-8 5-8 13" />
        <circle cx="80" cy="98" r="6" fill="#39242d" stroke="none" />
      </>
    ),
  },
  chat: {
    bg: "#ebd3f5",
    drawing: (
      <>
        <path fill="#fff" d="M26 20h72a12 12 0 0 1 12 12v40a12 12 0 0 1-12 12H56L34 102V84h-8a12 12 0 0 1-12-12V32a12 12 0 0 1 12-12Z" />
        <circle cx="42" cy="52" r="5" fill="#39242d" stroke="none" />
        <circle cx="62" cy="52" r="5" fill="#39242d" stroke="none" />
        <circle cx="82" cy="52" r="5" fill="#39242d" stroke="none" />
        <path fill="#16852b" d="M76 66h58a12 12 0 0 1 12 12v36a12 12 0 0 1-12 12h-6v18l-22-18H76a12 12 0 0 1-12-12V78a12 12 0 0 1 12-12Z" />
        <path fill="none" stroke="#fff" d="M82 88h46M82 104h28" />
      </>
    ),
  },
  shop: {
    bg: "#ffd0e0",
    drawing: (
      <>
        <path fill="#fff" d="M26 70h108v72H26Z" />
        <path fill="#8515a8" d="M88 92h30v50H88Z" />
        <path fill="#ffb800" d="M40 92h34v28H40Z" />
        <path fill="#f02d78" d="M28 24h104l14 40a16 16 0 0 1-33 0 16 16 0 0 1-33 0 16 16 0 0 1-33 0 16 16 0 0 1-33 0Z" />
        <path fill="none" d="M54 24 47 64M80 24v40M106 24l7 40" />
      </>
    ),
  },
  box: {
    bg: "#f3ebe8",
    drawing: (
      <>
        <path fill="#ffb800" d="M26 66h108v74H26Z" />
        <path fill="#fff" d="M68 66h24v24l-12-8-12 8Z" />
        <path fill="none" d="M26 66h108" />
        <path fill="none" stroke="#f02d78" strokeWidth="9" d="M118 50a40 32 0 0 0-72-6" />
        <path fill="none" stroke="#f02d78" strokeWidth="9" d="M42 20v26h26" />
      </>
    ),
  },
  lock: {
    bg: "#f3ebe8",
    drawing: (
      <>
        <path fill="none" strokeWidth="11" d="M52 72V50a28 28 0 0 1 56 0v22" />
        <rect fill="#8515a8" x="30" y="70" width="100" height="74" rx="14" />
        <circle fill="#ffb800" cx="80" cy="100" r="10" />
        <path fill="none" strokeWidth="7" d="M80 110v14" />
      </>
    ),
  },
  paper: {
    bg: "#f3ebe8",
    drawing: (
      <>
        <path fill="#fff" d="M36 16h60l28 28v100H36Z" />
        <path fill="#ffb800" d="M96 16v28h28Z" />
        <path fill="none" d="M54 66h52M54 84h52M54 102h30" />
        <path fill="none" stroke="#f02d78" d="M76 126q8-14 12-2t14-4" />
      </>
    ),
  },
  gift: {
    bg: "#ffdcc4",
    drawing: (
      <>
        <path fill="#fff" d="M28 76h104v66H28Z" />
        <path fill="#f02d78" d="M18 50h124v26H18Z" />
        <path fill="#ffb800" d="M68 50h24v92H68Z" />
        <path fill="#ffb800" d="M80 50C56 50 42 40 46 28s26-8 34 22c8-30 30-34 34-22s-10 22-34 22Z" />
      </>
    ),
  },
  person: {
    bg: "#ebd3f5",
    drawing: (
      <>
        <circle fill="#ffb800" cx="80" cy="54" r="30" />
        <path fill="#f02d78" d="M24 142c0-32 24-48 56-48s56 16 56 48Z" />
        <path fill="none" d="M68 60q12 12 24 0" />
        <circle cx="69" cy="48" r="4" fill="#39242d" stroke="none" />
        <circle cx="91" cy="48" r="4" fill="#39242d" stroke="none" />
      </>
    ),
  },
  plate: {
    bg: "#ffdcc4",
    drawing: (
      <>
        <circle fill="#fff" cx="80" cy="82" r="46" />
        <circle fill="none" cx="80" cy="82" r="30" />
        <circle cx="70" cy="77" r="4" fill="#39242d" stroke="none" />
        <circle cx="90" cy="77" r="4" fill="#39242d" stroke="none" />
        <path fill="none" d="M69 96q11-10 22 0" />
        <path fill="none" d="M10 40v22q0 9 8 9t8-9V40M18 40v88M142 128V40q12 12 12 34h-12" />
      </>
    ),
  },
};

export type PageArt = keyof typeof pageArt;
