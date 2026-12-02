import "@/components/site/night-scene/night-scene.css"

import { NightScenePlayer } from "@/components/site/night-scene/night-scene-player"

// Me under the sky with the telescope, earphones in. Pure SVG and CSS
// keyframes; the player only starts it while it is on screen.
export function NightScene() {
  return (
    <NightScenePlayer>
      <svg
        className="ns-svg"
        viewBox="-40 -24 640 196"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden
      >
        <defs>
          <linearGradient id="ns-smoke" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" className="ns-smoke-1" />
            <stop offset="1" className="ns-smoke-0" />
          </linearGradient>
        </defs>

        <path className="ns-ground" d="M-40 168H600" />
        <path
          className="ns-grass"
          d="M40 168l-2-5M43 168l1-6M46 168l3-4M118 168l-3-5M121 168l0-6M124 168l2-4M462 168l-2-5M465 168l1-7M468 168l3-5M520 168l-2-4M523 168l1-5"
        />

        <g>
          <g transform="translate(385 98) rotate(-9)" className="ns-leg-back">
            <rect className="ns-ln" x="-1.3" y="0" width="2.6" height="63" />
          </g>
          <g transform="translate(383 98) rotate(26)">
            <rect className="ns-ln" x="-1.7" y="0" width="3.4" height="77" />
            <rect
              className="ns-ln ns-f2"
              x="-2.6"
              y="40"
              width="5.2"
              height="6"
              rx="1"
            />
            <rect
              className="ns-ln ns-f2"
              x="-2.4"
              y="75.5"
              width="4.8"
              height="2.5"
              rx="1"
            />
          </g>
          <g transform="translate(387 98) rotate(-30)">
            <rect className="ns-ln" x="-1.7" y="0" width="3.4" height="80" />
            <rect
              className="ns-ln ns-f2"
              x="-2.6"
              y="42"
              width="5.2"
              height="6"
              rx="1"
            />
            <rect
              className="ns-ln ns-f2"
              x="-2.4"
              y="78.5"
              width="4.8"
              height="2.5"
              rx="1"
            />
          </g>
          <path className="ns-st ns-thin" d="M369 128L401 127" />
          <path className="ns-st ns-thin" d="M392 95c7 6 8 15 4 23" />
          <circle className="ns-ln ns-f2" cx="396" cy="119.5" r="1.8" />

          <g transform="translate(385 86) rotate(-130)">
            <rect
              className="ns-ln ns-f1"
              x="-52"
              y="3"
              width="128"
              height="14"
              rx="1.5"
            />
            <path className="ns-st ns-thin" d="M-40 3V17M58 3V17" />
            <rect
              className="ns-ln"
              x="76"
              y="1.5"
              width="30"
              height="17"
              rx="1.5"
            />
            <ellipse className="ns-lens" cx="106" cy="10" rx="2.6" ry="8.5" />
            <path className="ns-glint" d="M106.8 4.5c1.2 2.2 1.2 5.4 0.4 7.6" />
            <rect className="ns-ln" x="-64" y="5.5" width="12" height="9" />
            <circle className="ns-ln ns-f2" cx="-57" cy="3" r="2.2" />
            <circle className="ns-ln ns-f2" cx="-57" cy="17" r="2.2" />
            <rect
              className="ns-ln ns-f1"
              x="-73"
              y="4"
              width="9"
              height="11.5"
              rx="1.5"
            />
            <rect
              className="ns-ln"
              x="-71.5"
              y="15.5"
              width="6"
              height="10"
              rx="1"
            />
            <path className="ns-st ns-thin" d="M-72 21.5h7" />
            <path className="ns-st ns-thin" d="M30 17v4.5M46 17v4.5" />
            <rect
              className="ns-ln"
              x="24"
              y="21.5"
              width="30"
              height="5.5"
              rx="1"
            />
            <rect
              className="ns-ln ns-f2"
              x="-18"
              y="0"
              width="52"
              height="3"
              rx="0.8"
            />
            <rect
              className="ns-ln"
              x="-10"
              y="1"
              width="5"
              height="18.5"
              rx="1"
            />
            <rect
              className="ns-ln"
              x="24"
              y="1"
              width="5"
              height="18.5"
              rx="1"
            />
          </g>
          <rect
            className="ns-ln ns-f2"
            x="377"
            y="84"
            width="16"
            height="15"
            rx="2.5"
          />
          <circle className="ns-ln" cx="385" cy="87" r="3.4" />
          <path
            className="ns-sparkle"
            d="M318 -6l1 4 4 1-4 1-1 4-1-4-4-1 4-1z"
          />
        </g>

        <g>
          <path
            className="ns-ln ns-f1"
            d="M228 166C221 152 212 138 204 127C202 135 196 148 186 158.5L176.5 159.5C182 147 189 133 195 120.5C197 115.5 202.5 114 205 117.5C214 128 225 142 237 152.5L238 168L228 168Z"
          />

          <path
            className="ns-ln"
            d="M304 148C313 140 322 133 328 129C332 126.5 336.4 129.8 334.6 134.2C332.4 139.6 328.4 147.6 324.4 155L312 157Z"
          />

          <path
            className="ns-ln ns-f1"
            d="M302 168C297 168 296.6 159.4 303 159L326 158.2C333.5 158 334 168 327 168Z"
          />
          <path
            className="ns-st ns-thin"
            d="M310 159.2C312 162.4 311.6 165.2 310 168"
          />

          <path
            className="ns-ln"
            d="M237 168H295C298.6 168 299 163.4 296.4 160.2C294.4 157 292.6 152 290.8 146.8C287 144.8 282.6 143.6 277 143C270 142.4 262 143.4 255 145.8C249 147.8 243.4 150.4 237.6 151.8C236 157 236 162.4 237 168Z"
          />
          <path
            className="ns-st ns-thin"
            d="M241.6 150.6C240.2 156 240.4 162 241.4 168"
          />
          <path
            className="ns-st ns-thin"
            d="M288.4 147.4L285.6 154.6M286.4 146.4L283.8 152.6"
          />

          <path
            className="ns-fill"
            d="M300 140.5L290.6 146.8L296 160L304 156Z"
          />
          <path
            className="ns-st"
            d="M299.8 141C296.6 143.4 293.6 145.2 290.6 146.8"
          />

          <g className="ns-head">
            <path
              className="ns-ln"
              d="M299.5 141C298.8 138.6 299 136.2 300.6 135.4C302 134.8 303.2 135.4 304.2 134.9C304.9 134.4 305.2 133.6 305.9 133.5C306.6 133.4 307 133.6 307.7 133.3C307.8 132.2 308.5 131 309.8 130.8C311 130.7 311.6 131.6 311.9 132.6C312.1 133.3 312.4 133.8 312.9 133.8C313.6 134 314.2 133.2 315.1 133.4C317.6 134 319.6 135.8 320.8 138.2C322.6 141.4 323.4 145 323.1 148.4C322.6 153.8 318.4 158 312.8 158.4C308.6 158.7 305 157 302.5 154.6C300.6 150.4 300 145.6 299.5 141Z"
            />
            <path
              className="ns-ln ns-f2"
              d="M319.2 135.8C322.4 139 324.2 143.6 323.8 148.6C323.3 154.4 318.7 158.6 312.8 158.9C309 159.1 305.6 157.8 303 156C307 156.2 311.6 155.2 314.6 152.6C317.2 150.2 316.8 146 317.6 142.6C318 140.2 318.6 138 319.2 135.8Z"
            />
            <path
              className="ns-st ns-thin"
              d="M300.2 140.4C303 143.2 305.6 145 308.4 145.6"
            />
            <path
              className="ns-st ns-thin"
              d="M313 146.8C310.6 145.6 308.8 147.6 309.6 150C310.2 151.6 312.4 151.8 313.2 150.4"
            />
            <g className="ns-eye">
              <path
                className="ns-st ns-thin"
                d="M312.7 136.1C313.4 135.4 314.6 135.4 315.3 136.1"
              />
              <circle className="ns-ink" cx="314" cy="136.3" r="0.7" />
            </g>
            <circle className="ns-ink" cx="311.2" cy="148.6" r="1.7" />
            <g className="ns-note">
              <g className="ns-note-a">
                <ellipse
                  cx="0"
                  cy="0"
                  rx="2.4"
                  ry="1.7"
                  transform="rotate(-20)"
                />
                <path d="M2.1 -0.6V-9.5c1.4 1.8 3.8 2.4 3.6 5.2" />
              </g>
            </g>
          </g>

          <path
            className="ns-st ns-thin"
            d="M253.4 153.6C251.8 157 251.8 160.6 253 164"
          />
          <path
            className="ns-cable"
            d="M310.4 150C308.6 154.2 302.6 154.6 297.4 152.6C290.4 150 283.4 150.4 276.4 152.8C268.6 155.4 261 157.2 253 158"
          />
          <circle className="ns-ink" cx="283" cy="150.9" r="0.9" />

          <path
            className="ns-ln ns-f1"
            d="M240 153C228 153.6 214 155.2 202 156.4C195 157 189 156.4 184 157.6C174 159.4 162 160.6 150.6 161L150.6 168L240 168Z"
          />
          <g className="ns-foot">
            <path
              className="ns-ln ns-f2"
              d="M151.4 160.6C148.4 158 144.8 154.2 142.4 151.2C140.4 148.8 136.4 148.6 135.8 151.8L135.4 164.6C135.4 167 136.9 168 139.4 168L151.4 168Z"
            />
            <path className="ns-st" d="M136.4 150.6L136 166.4" />
            <path
              className="ns-st ns-thin"
              d="M145.8 156.2l-2.8 2M143.4 153.4l-2.8 2"
            />
          </g>

          <g transform="translate(287 151) rotate(153)">
            <g className="ns-a-upper">
              <path
                className="ns-ln"
                d="M0 -4.4C10 -4.6 20 -4.2 30 -3.8A3.8 3.8 0 0 1 30 3.8C20 4.2 10 4.6 0 4.4A4.4 4.4 0 0 1 0 -4.4Z"
              />
              <g transform="translate(30 0) rotate(107)">
                <g className="ns-a-fore">
                  <path
                    className="ns-ln"
                    d="M0 -3.7C9 -3.7 18 -3.2 26 -2.9L26 2.9C18 3.2 9 3.7 0 3.7A3.7 3.7 0 0 1 0 -3.7Z"
                  />
                  <path className="ns-st ns-thin" d="M24 -3V3" />
                  <g transform="translate(27 0)">
                    <g className="ns-a-hand">
                      <path
                        className="ns-ln"
                        d="M-1.5 -2.6C1.5 -3 4.4 -3 6.4 -2C7.8 -1.2 7.8 1.4 6.4 2.2C4.4 3.2 1.5 3.2 -1.5 2.6Z"
                      />
                      <g transform="translate(6 -0.6) rotate(5)">
                        <g className="ns-a-cig">
                          <path className="ns-cig" d="M-0.5 0H10" />
                          <path className="ns-paper" d="M-0.5 0H10" />
                          <path className="ns-filter" d="M-0.5 0H2.6" />
                          <circle className="ns-ember" cx="10.4" cy="0" r="1" />
                        </g>
                      </g>
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>

        <g>
          <g transform="translate(253.7 122)">
            <g className="ns-idle">
              <path
                className="ns-wisp"
                d="M0 0C-3 -5 3 -9 0 -14C-3 -19 2 -23 0 -28C-2 -32 1 -36 -1 -40"
              />
              <path
                className="ns-wisp ns-w2"
                d="M0.5 -2C3 -7 -2 -11 1.5 -17C4 -21 0 -26 2 -31"
              />
            </g>
          </g>
          <g transform="translate(304.5 131.5)">
            <g className="ns-puff">
              <path
                className="ns-wisp"
                d="M0 0C-5 -6 5 -10 0 -16C-4 -21 2 -25 6 -24"
              />
            </g>
            <g className="ns-puff ns-p2">
              <path
                className="ns-wisp"
                d="M2 -2C7 -7 1 -12 5 -18C8 -22 4 -27 1 -28"
              />
            </g>
            <g className="ns-puff ns-p3">
              <path
                className="ns-wisp"
                d="M-1 -1C-6 -5 -3 -11 -6 -15C-9 -19 -6 -24 -2 -25"
              />
            </g>
          </g>
        </g>
      </svg>
    </NightScenePlayer>
  )
}
