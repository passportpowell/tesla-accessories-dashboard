export function Overhead({ view }: { view: string }) {
  return (
    <g>
      <path
        d="M175 145 Q175 85 255 78 L736 82 Q820 94 833 155 L833 280 Q824 341 742 350 L258 350 Q177 341 170 279Z"
        fill="url(#body)"
        stroke="#829397"
        strokeWidth="2"
      />
      <path
        d="M345 104 299 163 299 270 349 324 M652 104 701 158 701 274 650 324"
        fill="none"
        stroke="#9da7a5"
        strokeWidth="2"
      />
      <path
        d="M363 108 637 108 671 162 673 272 636 320 366 320 329 270 329 165Z"
        fill="#0d1a22"
        stroke="#819397"
        strokeWidth="2"
      />
      <path
        d="M358 166 643 166 M357 266 644 266"
        stroke="#566b76"
        strokeWidth="2"
      />
      <path
        d="M183 150 212 123 M183 285 211 313 M810 133 816 292"
        stroke="#e4dcc6"
        strokeWidth="5"
      />
      {view === 'Frunk' ? (
        <g>
          <path
            d="M196 165 280 139 291 289 200 272Z"
            fill="#0a1319"
            stroke="#e4c18b"
            strokeWidth="3"
          />
          <path d="M215 177 266 164 274 269 213 259Z" fill="#25363e" />
        </g>
      ) : view === 'Boot and sub-trunk' ? (
        <g>
          <path
            d="M714 142 800 159 801 272 715 294Z"
            fill="#0a1319"
            stroke="#e4c18b"
            strokeWidth="3"
          />
          <rect
            x="735"
            y="177"
            width="48"
            height="77"
            rx="5"
            fill="#25363e"
            stroke="#758b95"
          />
          <text
            x="758"
            y="222"
            fontSize="12"
            textAnchor="middle"
            fill="#d3d9d8"
          >
            SUB
          </text>
        </g>
      ) : (
        <path
          d="M371 173 628 173 636 255 362 255Z"
          fill="#496a7b33"
          stroke="#e4c18b"
          strokeWidth="2"
        />
      )}
      <path
        d="M296 80 289 45 331 45 333 80 M700 82 707 47 745 47 749 84 M298 350 288 382 332 382 336 350 M701 350 710 383 750 383 746 349"
        fill="#0a1014"
        stroke="#50636d"
      />
    </g>
  );
}
export function WheelDetail() {
  return (
    <g>
      <path
        d="M255 233 Q260 49 500 45 Q740 52 745 233"
        stroke="#4a5b64"
        strokeWidth="28"
        fill="none"
      />
      <circle
        cx="500"
        cy="233"
        r="149"
        fill="#0a1014"
        stroke="#586b75"
        strokeWidth="3"
      />
      <circle
        cx="500"
        cy="233"
        r="119"
        fill="#1c2b33"
        stroke="#b9c0be"
        strokeWidth="5"
      />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <path
          key={a}
          d="M483 212 465 126 513 121 520 210Z"
          fill="#9eaaa9"
          transform={`rotate(${a} 500 233)`}
        />
      ))}
      <circle
        cx="500"
        cy="233"
        r="34"
        fill="#465860"
        stroke="#c4c8c0"
        strokeWidth="3"
      />
      <circle cx="500" cy="233" r="12" fill="#afb7b2" />
      <path d="M344 352 656 352" stroke="#101619" strokeWidth="7" />
    </g>
  );
}
export function DoorDetail() {
  return (
    <g>
      <path
        d="M254 141 538 92 680 140 698 327 269 353Z"
        fill="url(#body)"
        stroke="#8b9b9f"
        strokeWidth="2"
      />
      <path
        d="M284 161 538 117 657 157 663 224 287 245Z"
        fill="#0a1a23"
        stroke="#819397"
        strokeWidth="2"
      />
      <path d="M278 262 663 245" stroke="#baa989" strokeWidth="2" />
      <path
        d="M292 284 428 271 434 290 295 304Z"
        fill="#0c1920"
        stroke="#596e78"
      />
      <path d="M543 247 586 244" stroke="#c8d0c9" strokeWidth="5" />
      <path d="M281 330 671 306" stroke="#809394" strokeWidth="3" />
      <path
        d="M694 194 819 170 821 322 697 328"
        fill="#14242d"
        stroke="#758c96"
        strokeWidth="2"
      />
      <ellipse cx="628" cy="322" rx="15" ry="4" fill="#f6db9f" />
      <path d="M620 328 518 392 734 392 642 328" fill="url(#halo)" />
    </g>
  );
}
