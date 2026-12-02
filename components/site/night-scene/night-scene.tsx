import "@/components/site/night-scene/night-scene.css"

import { NightScenePlayer } from "@/components/site/night-scene/night-scene-player"

// Me on a rock by a tree, earphones in, with a radio dish pointed at the
// sky. Pure SVG and CSS keyframes; the player starts it only while it is on
// screen and raises the ground as you reach the bottom of the page.
export function NightScene() {
  return (
    <NightScenePlayer>
      <svg className="ns-svg" viewBox="0 0 1200 440" aria-hidden>
        <defs>
          <clipPath id="ns-canopy">
            <circle cx="138" cy="178" r="26" />
            <circle cx="162" cy="158" r="31" />
            <circle cx="186" cy="180" r="24" />
            <circle cx="150" cy="198" r="18" />
            <circle cx="208" cy="110" r="28" />
            <circle cx="236" cy="86" r="32" />
            <circle cx="262" cy="106" r="27" />
            <circle cx="232" cy="124" r="24" />
            <circle cx="282" cy="156" r="27" />
            <circle cx="308" cy="140" r="26" />
            <circle cx="328" cy="162" r="21" />
            <circle cx="300" cy="176" r="21" />
            <circle cx="222" cy="176" r="18" />
            <circle cx="246" cy="168" r="21" />
          </clipPath>
        </defs>
        <g className="ns-far">
          <path
            className="ns-far-1"
            d="M-600 1400L-600 1417.5A1700 1700 0 0 1 1800 492L1800 1400Z"
          />
          <path
            className="ns-far-2"
            d="M-600 1400L-600 469A1500 1500 0 0 1 1800 NaNL1800 1400Z"
          />
          <g className="ns-far-dish" transform="translate(1048 293.7) scale(1)">
            <path d="M-6 0L-2 -16H2L6 0Z" />
            <ellipse
              cx="-3"
              cy="-24"
              rx="15"
              ry="8"
              transform="rotate(-34 -3 -24)"
            />
            <path d="M-9 -30L-11 -34" className="ns-far-feed" />
          </g>
          <g
            className="ns-far-dish"
            transform="translate(1112 296.7) scale(0.82)"
          >
            <path d="M-6 0L-2 -16H2L6 0Z" />
            <ellipse
              cx="-3"
              cy="-24"
              rx="15"
              ry="8"
              transform="rotate(-34 -3 -24)"
            />
            <path d="M-9 -30L-11 -34" className="ns-far-feed" />
          </g>
          <g
            className="ns-far-dish"
            transform="translate(1166 301.1) scale(0.7)"
          >
            <path d="M-6 0L-2 -16H2L6 0Z" />
            <ellipse
              cx="-3"
              cy="-24"
              rx="15"
              ry="8"
              transform="rotate(-34 -3 -24)"
            />
            <path d="M-9 -30L-11 -34" className="ns-far-feed" />
          </g>
        </g>
        <g className="ns-land">
          <path
            className="ns-ground"
            d="M-1400 1400L-1400 1085.9A3000 3000 0 0 1 2600 1085.9L2600 1400Z"
          />
          <path
            className="ns-ground-rim"
            d="M-1400 1085.9A3000 3000 0 0 1 2600 1085.9"
          />
          <path
            className="ns-ground-low"
            d="M-1400 1400L-1400 1131.9A3000 3000 0 0 1 2600 1131.9L2600 1400Z"
          />
          <path
            className="ns-pebble"
            d="M96 394.3h4.3M470 362.1h9M560 342.9h8.9M640 345.4h8.1M990 372.3h11.7M1080 396h11.7M1150 409.6h4.4M30 397.6h8M700 351.7h5"
          />
          <g transform="translate(-50 6)">
            <path
              className="ns-bark"
              d="M192 351C205 330 208 292 211 252L233 246C232 290 230 330 242 351Z"
            />
            <path
              className="ns-bark-dk"
              d="M224 250L233 246C232 290 230 330 242 351H230C226 320 226 286 224 250Z"
            />
            <g className="ns-crown">
              <path
                className="ns-bark"
                d="M218 252.8L189.4 211.8A4 4 0 0 0 182.6 216.2L208 259.2A6 6 0 0 0 218 252.8ZM189.3 211.7L162.1 174.5A2.6 2.6 0 0 0 157.9 177.5L182.7 216.3A4 4 0 0 0 189.3 211.7ZM230 250.6L233.5 176.4A5.5 5.5 0 0 0 222.5 175.6L214 249.4A8 8 0 0 0 230 250.6ZM233.5 176.6L239 98.3A3 3 0 0 0 233 97.7L222.5 175.4A5.5 5.5 0 0 0 233.5 176.6ZM233.3 244.2L270.9 202.8A4 4 0 0 0 265.1 197.2L224.7 235.8A6 6 0 0 0 233.3 244.2ZM271.1 202.5L304 159.6A2.6 2.6 0 0 0 300 156.4L264.9 197.5A4 4 0 0 0 271.1 202.5ZM230.8 197.9L247.6 171.1A2 2 0 0 0 244.4 168.9L225.2 194.1A3.4 3.4 0 0 0 230.8 197.9Z"
              />
              <circle className="ns-leaf-1" cx="138" cy="178" r="26" />
              <circle className="ns-leaf-1" cx="162" cy="158" r="31" />
              <circle className="ns-leaf-1" cx="186" cy="180" r="24" />
              <circle className="ns-leaf-1" cx="150" cy="198" r="18" />
              <circle className="ns-leaf-1" cx="208" cy="110" r="28" />
              <circle className="ns-leaf-1" cx="236" cy="86" r="32" />
              <circle className="ns-leaf-1" cx="262" cy="106" r="27" />
              <circle className="ns-leaf-1" cx="232" cy="124" r="24" />
              <circle className="ns-leaf-1" cx="282" cy="156" r="27" />
              <circle className="ns-leaf-1" cx="308" cy="140" r="26" />
              <circle className="ns-leaf-1" cx="328" cy="162" r="21" />
              <circle className="ns-leaf-1" cx="300" cy="176" r="21" />
              <circle className="ns-leaf-1" cx="222" cy="176" r="18" />
              <circle className="ns-leaf-1" cx="246" cy="168" r="21" />
              <g clipPath="url(#ns-canopy)">
                <circle className="ns-leaf-2" cx="131" cy="169" r="22.4" />
                <circle className="ns-leaf-2" cx="155" cy="149" r="26.7" />
                <circle className="ns-leaf-2" cx="179" cy="171" r="20.6" />
                <circle className="ns-leaf-2" cx="143" cy="189" r="15.5" />
                <circle className="ns-leaf-2" cx="201" cy="101" r="24.1" />
                <circle className="ns-leaf-2" cx="229" cy="77" r="27.5" />
                <circle className="ns-leaf-2" cx="255" cy="97" r="23.2" />
                <circle className="ns-leaf-2" cx="225" cy="115" r="20.6" />
                <circle className="ns-leaf-2" cx="275" cy="147" r="23.2" />
                <circle className="ns-leaf-2" cx="301" cy="131" r="22.4" />
                <circle className="ns-leaf-2" cx="321" cy="153" r="18.1" />
                <circle className="ns-leaf-2" cx="293" cy="167" r="18.1" />
                <circle className="ns-leaf-2" cx="215" cy="167" r="15.5" />
                <circle className="ns-leaf-2" cx="239" cy="159" r="18.1" />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(128.8 160.4) rotate(33.8) scale(1.1)"
                />
                <path
                  className="ns-leaf-1"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(148.6 182.3) rotate(58.5) scale(1.4)"
                />
                <path
                  className="ns-leaf-1"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(150.8 196.2) rotate(40.5) scale(1)"
                />
                <path
                  className="ns-leaf-1"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(142.3 194.7) rotate(20.2) scale(0.9)"
                />
                <path
                  className="ns-leaf-1"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(159 179.1) rotate(43.4) scale(1.1)"
                />
                <path
                  className="ns-leaf-1"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(172.7 157.6) rotate(34.8) scale(1.1)"
                />
                <path
                  className="ns-leaf-1"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(171.4 158.2) rotate(34.8) scale(0.9)"
                />
                <path
                  className="ns-leaf-1"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(164.6 184.4) rotate(56.6) scale(1.3)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(138.8 167.7) rotate(67.7) scale(1.3)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(177.9 166.9) rotate(30.9) scale(1.1)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(171.7 180.3) rotate(44) scale(1.3)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(177.7 166) rotate(53.7) scale(1.3)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(140.1 202) rotate(67.4) scale(1.4)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(202.6 89.9) rotate(67.3) scale(1.3)"
                />
                <path
                  className="ns-leaf-1"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(211.3 122) rotate(57.9) scale(1)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(194.6 94.7) rotate(42.2) scale(1.1)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(229 69.5) rotate(33.7) scale(1)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(224.1 78.5) rotate(63.9) scale(1.3)"
                />
                <path
                  className="ns-leaf-1"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(253.8 127.5) rotate(10.1) scale(1)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(254 84.8) rotate(20.4) scale(1)"
                />
                <path
                  className="ns-leaf-1"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(280.4 99.7) rotate(20.5) scale(1)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(256.1 100) rotate(58.7) scale(1.2)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(232.1 115) rotate(29.9) scale(1.3)"
                />
                <path
                  className="ns-leaf-1"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(246.5 119.8) rotate(45.3) scale(1.3)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(226.8 107) rotate(45.9) scale(1)"
                />
                <path
                  className="ns-leaf-1"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(247.4 128.5) rotate(23.5) scale(1.2)"
                />
                <path
                  className="ns-leaf-1"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(281.9 167.7) rotate(47.2) scale(1.2)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(286.6 144.9) rotate(64.3) scale(0.9)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(276.7 142.3) rotate(57.5) scale(1.2)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(285.3 146.8) rotate(65.2) scale(1.2)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(288.6 142.6) rotate(62) scale(1.3)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(304.9 118.3) rotate(61.5) scale(1)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(306.1 130) rotate(17.5) scale(1.4)"
                />
                <path
                  className="ns-leaf-1"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(316.3 137.6) rotate(14.6) scale(1)"
                />
                <path
                  className="ns-leaf-1"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(327.9 132.2) rotate(67.4) scale(1)"
                />
                <path
                  className="ns-leaf-1"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(330.1 168.3) rotate(38.2) scale(1.2)"
                />
                <path
                  className="ns-leaf-1"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(334.5 170.1) rotate(38.9) scale(1)"
                />
                <path
                  className="ns-leaf-1"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(334.5 164.3) rotate(15.6) scale(1.2)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(311.9 165.3) rotate(53.7) scale(1.2)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(296.6 165.4) rotate(46.8) scale(1.4)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(302.4 157.7) rotate(52.7) scale(1.2)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(302.7 168) rotate(13.9) scale(1.3)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(292.9 166.7) rotate(42.7) scale(1.1)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(215.3 176.2) rotate(14) scale(0.9)"
                />
                <path
                  className="ns-leaf-1"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(225.8 187.7) rotate(17.5) scale(0.9)"
                />
                <path
                  className="ns-leaf-1"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(262.8 168.2) rotate(62.2) scale(0.9)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(247.2 157.8) rotate(34.1) scale(1.4)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(247.9 161.8) rotate(69.6) scale(1)"
                />
                <path
                  className="ns-leaf-3"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                  transform="translate(238.7 158.9) rotate(12) scale(1)"
                />
              </g>
              <g transform="translate(132 201.9) rotate(115.6) scale(1.2)">
                <path
                  className="ns-leaf-2 ns-flutter"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                />
              </g>
              <path
                className="ns-leaf-3"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(112.9 171.1) rotate(202.2) scale(1.1)"
              />
              <path
                className="ns-leaf-2"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(152.6 130.4) rotate(260.5) scale(1.6)"
              />
              <path
                className="ns-leaf-3"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(172.4 130.5) rotate(291.3) scale(1.4)"
              />
              <path
                className="ns-leaf-3"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(143 133.9) rotate(252.4) scale(1.2)"
              />
              <g transform="translate(174.9 199.5) rotate(109.5) scale(1.2)">
                <path
                  className="ns-leaf-2 ns-flutter"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                />
              </g>
              <path
                className="ns-leaf-3"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(207.9 170.9) rotate(348.9) scale(1)"
              />
              <path
                className="ns-leaf-2"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(182.5 203.4) rotate(98.9) scale(1.1)"
              />
              <path
                className="ns-leaf-2"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(204.6 168) rotate(320.5) scale(1.4)"
              />
              <path
                className="ns-leaf-2"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(165.6 190) rotate(316) scale(1.2)"
              />
              <g transform="translate(138.6 211) rotate(122.8) scale(1.4)">
                <path
                  className="ns-leaf-2 ns-flutter"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                />
              </g>
              <path
                className="ns-leaf-3"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(152 216.6) rotate(81.9) scale(1.4)"
              />
              <path
                className="ns-leaf-3"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(189.7 89.4) rotate(228.6) scale(1.6)"
              />
              <path
                className="ns-leaf-2"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(185.6 127) rotate(130.4) scale(1.2)"
              />
              <path
                className="ns-leaf-3"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(194.8 133.8) rotate(133.8) scale(1.1)"
              />
              <g transform="translate(185.9 124.6) rotate(125.3) scale(1.1)">
                <path
                  className="ns-leaf-3 ns-flutter"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                />
              </g>
              <path
                className="ns-leaf-2"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(215.5 63.5) rotate(225.5) scale(1.1)"
              />
              <path
                className="ns-leaf-3"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(264.8 70.6) rotate(351.4) scale(1.5)"
              />
              <path
                className="ns-leaf-1"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(238.2 55.2) rotate(249.5) scale(1)"
              />
              <path
                className="ns-leaf-2"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(264.1 133.6) rotate(72.5) scale(1.5)"
              />
              <g transform="translate(281.5 123.9) rotate(17.8) scale(1.4)">
                <path
                  className="ns-leaf-3 ns-flutter"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                />
              </g>
              <path
                className="ns-leaf-1"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(284.1 94.2) rotate(352) scale(1.6)"
              />
              <path
                className="ns-leaf-2"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(229.7 146.5) rotate(81.3) scale(1)"
              />
              <path
                className="ns-leaf-1"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(253.9 128.6) rotate(32.7) scale(1.4)"
              />
              <path
                className="ns-leaf-3"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(284.5 129.9) rotate(262.8) scale(1.5)"
              />
              <g transform="translate(261.4 171.3) rotate(138.6) scale(1.3)">
                <path
                  className="ns-leaf-3 ns-flutter"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                />
              </g>
              <path
                className="ns-leaf-2"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(305.6 115.1) rotate(275.8) scale(1.1)"
              />
              <path
                className="ns-leaf-3"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(333.9 139) rotate(376.5) scale(1.1)"
              />
              <path
                className="ns-leaf-3"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(307.3 162.3) rotate(192.7) scale(1.3)"
              />
              <path
                className="ns-leaf-2"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(335.8 180.8) rotate(50.7) scale(1.3)"
              />
              <g transform="translate(293.8 195.7) rotate(92.7) scale(1.2)">
                <path
                  className="ns-leaf-3 ns-flutter"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                />
              </g>
              <path
                className="ns-leaf-1"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(301.9 196.9) rotate(81.3) scale(1.5)"
              />
              <path
                className="ns-leaf-3"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(230.3 159.2) rotate(316.7) scale(1.6)"
              />
              <path
                className="ns-leaf-1"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(207.4 165.2) rotate(236.3) scale(1.1)"
              />
              <path
                className="ns-leaf-1"
                d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                transform="translate(262.9 177.3) rotate(8.1) scale(1.4)"
              />
              <g transform="translate(259.1 182.6) rotate(56.9) scale(1.3)">
                <path
                  className="ns-leaf-1 ns-flutter"
                  d="M0 0C2.5 -2.6 7 -2.6 10 0C7 2.6 2.5 2.6 0 0Z"
                />
              </g>
            </g>
          </g>
          <g transform="translate(400 328.7) scale(1.6)">
            <path
              className="ns-rock"
              d="M-82 10L-83 -14L-73 -36L-53 -48L-31 -50L-13 -41L-3 -21L1 10Z"
            />
            <path
              className="ns-rock-lit"
              d="M-83 -14L-73 -36L-53 -48L-31 -50L-43 -37L-62 -28Z"
            />
            <path
              className="ns-hood-dk"
              d="M-36 -49.5L-54.7 -33.2A4.2 4.2 0 0 0 -49.3 -26.8L-30 -42.5A4.6 4.6 0 0 0 -36 -49.5ZM-56.2 -29.6L-53.6 -7.7A3.6 3.6 0 0 0 -46.4 -8.3L-47.8 -30.4A4.2 4.2 0 0 0 -56.2 -29.6Z"
            />
            <path
              className="ns-skin-dk"
              d="M-53.2 -7.5L-51.8 -1.5A2.8 2.8 0 0 0 -46.2 -2.5L-46.8 -8.5A3.2 3.2 0 0 0 -53.2 -7.5Z"
            />
            <path
              className="ns-pants-dk"
              d="M2.3 0L48.3 -4A6 6 0 0 0 47.7 -16L1.7 -16A8 8 0 0 0 2.3 0ZM47.3 -4L87.4 -0.4A4.6 4.6 0 0 0 88.6 -9.6L48.7 -16A6 6 0 0 0 47.3 -4Z"
            />
            <path
              className="ns-shoe-dk"
              d="M84 0V-7C84 -10 86 -11 89 -11H91C93 -8 97 -6.5 100 -5.6C102.4 -4.8 103.4 -3 103.4 -1V0Z"
            />
            <path
              className="ns-hood"
              d="M-38 -58C-46 -46 -32 -16 -16 -1L12 -1C16 -10 10 -22 2 -30C-6 -38 -14 -48 -22 -57Z"
            />
            <path
              className="ns-hood-dk"
              d="M-38 -58C-46 -46 -32 -16 -16 -1L-6 -1C-20 -14 -34 -38 -30 -55Z"
            />
            <path
              className="ns-hood-dk"
              d="M-14 -22C-8 -26 -2 -26 3 -22L8 -10C1 -12 -6 -12 -12 -10Z"
            />
            <path
              className="ns-skin-dk"
              d="M-26.8 -52.9L-31 -61.8A4.4 4.4 0 0 0 -39 -58.2L-35.2 -49.1A4.6 4.6 0 0 0 -26.8 -52.9Z"
            />
            <path
              className="ns-hood-dk"
              d="M-46 -62C-50 -54 -44 -46 -34 -47C-29 -48 -26 -52 -27 -55C-34 -54 -40 -57 -42 -64Z"
            />
            <path className="ns-string" d="M-25 -52L-19 -40M-22 -54L-15 -43" />
            <path
              className="ns-pants"
              d="M1.1 -1.6L42.1 -32.1A7.2 7.2 0 0 0 33.9 -43.9L-9.1 -16.4A9 9 0 0 0 1.1 -1.6ZM32.5 -33.7L60.1 -1.9A5 5 0 0 0 67.9 -8.1L43.5 -42.3A7 7 0 0 0 32.5 -33.7Z"
            />
            <path
              className="ns-hood"
              d="M-14 -1H8C11 -6 10 -12 6 -17L-6 -24C-10 -16 -14 -8 -14 -1Z"
            />
            <path
              className="ns-hood-dk"
              d="M-14 -1H8C9 -3 9.4 -5 9.2 -7H-13.6C-13.9 -5 -14 -3 -14 -1Z"
            />
            <path
              className="ns-shoe"
              d="M57 0V-7C57 -10 59 -11 62 -11H65C67 -8 71 -6.5 75 -5.6C78.4 -4.8 80.4 -3 80.4 -1V0Z"
            />
            <path className="ns-sole" d="M57 -1.8H80.4V0H57Z" />
            <path className="ns-sole" d="M84 -1.8H103.4V0H84Z" />
            <path
              className="ns-cable"
              d="M-39 -63.3C-38 -55.3 -34 -54 -27 -46M-31 -55C-31 -51 -29 -48 -27 -46C-22 -40 -14 -32 -6 -24"
            />
            <g className="ns-nod">
              <g transform="translate(-39 -66) rotate(-26)">
                <path
                  className="ns-skin"
                  d="M-9 -6C-9 -11 -3 -13.4 2 -12.8C7 -12.2 10 -8.6 10.2 -4.6C10.4 -2.6 11.4 -0.6 12.8 1.6C13.1 2.3 12.5 2.8 11.6 2.9L10.4 3.1C10.8 4.1 10.6 5 10.2 5.7C10.6 6.6 10.2 7.6 9.6 8.2C8.6 10.6 6 12 2.5 12C-2 12 -6 10 -8 6Z"
                />
                <path
                  className="ns-hair"
                  d="M-2.5 4.5C-0.5 8 3 9.2 6.4 8.2C7.6 7.8 8.6 7.6 9.7 7.9C9.2 11 6.3 13.4 2.4 13.4C-2.4 13.4 -5.8 10.6 -7.2 7Z"
                />
                <path
                  className="ns-hair"
                  d="M7.4 5.9C8.4 5.4 9.6 5.4 10.5 5.9L10.3 6.6C9.4 6.4 8.4 6.5 7.6 6.8Z"
                />
                <path
                  className="ns-hair"
                  d="M-10.4 5C-12.6 -3 -9.6 -12.4 -1.4 -13.8C4.8 -14.8 9.8 -11.6 11.2 -6.6C8.6 -8.8 5.4 -9.2 2.2 -8.2C0.4 -5.4 -1.2 -2.6 -2.4 1.4C-3.6 4.4 -6 6.6 -8.4 6.8Z"
                />
                <path
                  className="ns-hair"
                  d="M-6 -11C-4 -15.6 2 -16.4 6 -14.4C4.6 -13.4 4 -12.4 4.4 -11.4C7.6 -12.6 10.6 -11 11.6 -8.2C9 -9.4 6 -9.2 3.6 -8Z"
                />
                <path
                  className="ns-skin-dk"
                  d="M-3.6 -1.8C-1.6 -2.4 0.4 -1 0.4 1.2C0.4 3.4 -1.4 4.8 -3.4 4.2Z"
                />
                <circle className="ns-bud" cx="-1.2" cy="2.4" r="1.1" />
                <path
                  className="ns-brow"
                  d="M5.2 -4.6C6.4 -5.2 7.8 -5.2 9 -4.6"
                />
                <g className="ns-eye">
                  <path
                    className="ns-eye-ln"
                    d="M6 -2.4C6.9 -1.7 8 -1.7 8.9 -2.4"
                  />
                </g>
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
            </g>
            <g className="ns-arm-up">
              <path
                className="ns-hood"
                d="M-30 -38.5L1.3 -18A4.8 4.8 0 0 0 6.7 -26L-24 -47.5A5.4 5.4 0 0 0 -30 -38.5Z"
              />
              <g className="ns-arm-fore">
                <path
                  className="ns-hood"
                  d="M7 -18.2L34 -40.4A4 4 0 0 0 29.1 -46.7L1 -25.8A4.8 4.8 0 0 0 7 -18.2Z"
                />
                <path
                  className="ns-hood-dk"
                  d="M31.8 -38.4L34.2 -40.2A4.2 4.2 0 0 0 29 -46.9L26.6 -45A4.2 4.2 0 0 0 31.8 -38.4Z"
                />
                <g className="ns-hand">
                  <path
                    className="ns-skin"
                    d="M29.9 -40.8L35.8 -38A2.5 2.5 0 0 0 38.4 -42.2L33.3 -46.3A3.2 3.2 0 0 0 29.9 -40.8Z"
                  />
                  <g className="ns-cig">
                    <path className="ns-cig-paper" d="M36.5 -40.8L44.8 -34.3" />
                    <path
                      className="ns-cig-filter"
                      d="M36.5 -40.8L38.7 -39.1"
                    />
                    <circle className="ns-ember" cx="45.5" cy="-33.8" r="1.2" />
                  </g>
                  <path
                    className="ns-skin"
                    d="M32.1 -40.6L34.9 -37.9A1.6 1.6 0 0 0 37.6 -39.6L36.1 -43.3A2.4 2.4 0 0 0 32.1 -40.6Z"
                  />
                </g>
              </g>
            </g>
            <g transform="translate(45.9 -35)">
              <g className="ns-wisp-idle">
                <path
                  className="ns-wisp"
                  pathLength="1"
                  d="M0 0C-3 -6 3 -10 0 -16C-3 -22 3 -26 2 -32C1 -38 7 -42 8 -48"
                />
                <path
                  className="ns-wisp ns-wisp-b"
                  pathLength="1"
                  d="M0 0C3 -6 -2 -11 1 -18C4 -24 1 -30 4 -36"
                />
              </g>
            </g>
            <g transform="translate(-26 -67.2)">
              <path
                className="ns-curl"
                pathLength="1"
                d="M0 0C8 -4 6 -14 14 -20C22 -26 30 -20 32 -30C34 -42 46 -44 54 -54C62 -64 58 -76 70 -84C80 -92 92 -88 98 -100"
              />
              <path
                className="ns-curl ns-curl-b"
                pathLength="1"
                d="M0 0C6 -8 14 -8 16 -16C18 -26 12 -32 20 -42C28 -52 40 -48 44 -60C48 -72 42 -80 52 -92"
              />
              <path
                className="ns-curl ns-curl-c"
                pathLength="1"
                d="M0 0C10 -2 14 -10 12 -16C10 -24 20 -28 26 -24C32 -20 34 -30 42 -36C50 -42 62 -38 68 -48C74 -58 70 -66 80 -76"
              />
            </g>
          </g>
          <g className="ns-dish">
            <path className="ns-ped-dk" d="M774 216L744 290.9H862L834 216Z" />
            <path
              className="ns-ped-lattice"
              d="M764 242L850 288M844 242L756 288M764 242H844M754 288H854"
            />
            <path className="ns-ped" d="M734 290.9H872L880 332.9H726Z" />
            <path className="ns-ped-lit" d="M734 290.9H872L873 296.9H733Z" />
            <path className="ns-ped-dk" d="M822 296.9H834V318.9H822Z" />
            <g className="ns-dish-track">
              <path
                className="ns-ped"
                d="M812.8 210.2L812.7 194.8A12 12 0 0 0 789.2 199.6L795.2 213.8A9 9 0 0 0 812.8 210.2Z"
              />
              <circle className="ns-ped-lit" cx="804" cy="212" r="7" />
              <ellipse
                className="ns-dish-back"
                cx="769"
                cy="150.5"
                rx="167"
                ry="88.5"
                transform="rotate(-34.4 769 150.5)"
              />
              <g transform="translate(4.3 6.3)">
                <ellipse
                  className="ns-dish-back"
                  cx="769"
                  cy="150.5"
                  rx="167"
                  ry="88.5"
                  transform="rotate(-34.4 769 150.5)"
                />
              </g>
              <ellipse
                className="ns-dish-face"
                cx="770"
                cy="152"
                rx="164"
                ry="86.9"
                transform="rotate(-34.4 770 152)"
              />
              <ellipse
                className="ns-dish-ring"
                cx="781"
                cy="168"
                rx="127.9"
                ry="67.8"
                transform="rotate(-34.4 781 168)"
              />
              <ellipse
                className="ns-dish-ring2"
                cx="791.1"
                cy="182.7"
                rx="82"
                ry="43.4"
                transform="rotate(-34.4 791.1 182.7)"
              />
              <ellipse
                className="ns-dish-ring"
                cx="797"
                cy="191.3"
                rx="32.8"
                ry="17.4"
                transform="rotate(-34.4 797 191.3)"
              />
              <path
                className="ns-dish-seam"
                d="M824 172.8L905.3 59.3M802 169.7L795.1 43.6M774.9 188.2L659.8 136.3M769.9 209.9L634.7 244.7M792 213L744.9 260.4M819 194.5L880.2 167.7"
              />
              <path
                className="ns-strut"
                d="M830.8 38.2L745.9 116.9M641.9 167.7L745.9 116.9M710.5 267.8L745.9 116.9M899.5 138.2L745.9 116.9"
              />
              <g transform="translate(743 112.7) rotate(-34.4)">
                <rect
                  className="ns-feed"
                  x="-8"
                  y="-4"
                  width="16"
                  height="20"
                  rx="2.5"
                />
                <rect
                  className="ns-feed-dk"
                  x="-10"
                  y="-7"
                  width="20"
                  height="5"
                  rx="2"
                />
                <circle className="ns-glint" cx="3" cy="-4.5" r="2" />
              </g>
            </g>
          </g>
          <g className="ns-grass">
            <path
              style={{ animationDelay: "-6.7s" }}
              d="M-567.8 557.3Q-566.6 549.1 -566.8 543.6Q-566 550.4 -565.2 557.3ZM-565.2 557.3Q-563 548.5 -560.8 542.6Q-562.7 550 -562.6 557.3ZM-562.6 557.3Q-561 551.4 -560.3 547.5Q-560.5 552.4 -560 557.3ZM-560 557.3Q-558.8 551.5 -559 547.7Q-558.2 552.5 -557.4 557.3ZM-557.4 557.3Q-555.1 548.4 -552.7 542.4Q-554.8 549.9 -554.8 557.3Z"
            />
            <path
              style={{ animationDelay: "-6.6s" }}
              d="M-517.4 537.3Q-515.2 528.4 -513 522.5Q-514.9 529.9 -514.8 537.3ZM-514.8 537.3Q-512.7 528.7 -510.8 523Q-512.4 530.1 -512.2 537.3ZM-512.2 537.3Q-510.2 527.8 -508.6 521.5Q-509.9 529.4 -509.6 537.3ZM-509.6 537.3Q-507.6 531.5 -505.9 527.7Q-507.2 532.5 -507 537.3Z"
            />
            <path
              style={{ animationDelay: "-6.6s" }}
              d="M-481.7 522.8Q-479.4 517.7 -477.1 514.3Q-479.2 518.6 -479.1 522.8ZM-479.1 522.8Q-476.9 515 -474.7 509.9Q-476.6 516.3 -476.5 522.8ZM-476.5 522.8Q-474.3 516.1 -472.2 511.6Q-474 517.2 -473.9 522.8ZM-473.9 522.8Q-473.1 514.1 -474.2 508.3Q-472.3 515.6 -471.3 522.8ZM-471.3 522.8Q-470.2 517.4 -470.6 513.7Q-469.5 518.3 -468.7 522.8Z"
            />
            <path
              style={{ animationDelay: "-6.5s" }}
              d="M-453.6 512.7Q-451.7 504.1 -450.4 498.4Q-451.3 505.5 -451 512.7ZM-451 512.7Q-448.7 503.9 -446.3 498Q-448.4 505.3 -448.4 512.7ZM-448.4 512.7Q-447.3 504.1 -447.7 498.4Q-446.6 505.5 -445.8 512.7ZM-445.8 512.7Q-444.2 505.4 -443.6 500.6Q-443.7 506.6 -443.2 512.7Z"
            />
            <path
              style={{ animationDelay: "-6.5s" }}
              d="M-414.5 498.4Q-412.8 490.2 -411.9 484.7Q-412.3 491.5 -411.9 498.4ZM-411.9 498.4Q-410.2 492.1 -409.4 488Q-409.8 493.2 -409.3 498.4ZM-409.3 498.4Q-407.3 492.9 -405.6 489.2Q-406.9 493.8 -406.7 498.4ZM-406.7 498.4Q-405.4 490 -405.4 484.5Q-404.8 491.4 -404.1 498.4Z"
            />
            <path
              style={{ animationDelay: "-6.4s" }}
              d="M-379.8 486.3Q-377.4 479.1 -374.7 474.3Q-377.2 480.3 -377.2 486.3ZM-377.2 486.3Q-375.9 479 -375.8 474.2Q-375.3 480.2 -374.6 486.3ZM-374.6 486.3Q-372.8 478.8 -371.7 473.9Q-372.4 480.1 -372 486.3ZM-372 486.3Q-370.3 478.7 -369.1 473.6Q-369.8 479.9 -369.4 486.3Z"
            />
            <path
              style={{ animationDelay: "-6.4s" }}
              d="M-347 475.7Q-345.7 470.8 -345.5 467.6Q-345.1 471.6 -344.4 475.7ZM-344.4 475.7Q-342.1 468.1 -339.7 463Q-341.9 469.3 -341.8 475.7ZM-341.8 475.7Q-340.4 468 -340 462.9Q-339.8 469.3 -339.2 475.7Z"
            />
            <path
              style={{ animationDelay: "-6.4s" }}
              d="M-310.5 463.5Q-309.5 458.6 -310.1 455.3Q-308.8 459.4 -307.9 463.5ZM-307.9 463.5Q-306.3 459 -305.6 456Q-305.8 459.7 -305.3 463.5ZM-305.3 463.5Q-304.4 457.2 -305.3 453.1Q-303.7 458.3 -302.7 463.5ZM-302.7 463.5Q-301.3 455.8 -300.8 450.7Q-300.7 457.1 -300.1 463.5Z"
            />
            <path
              style={{ animationDelay: "-6.3s" }}
              d="M-267.7 450.7Q-266.4 441.9 -266.5 436.1Q-265.8 443.4 -265.1 450.7ZM-265.1 450.7Q-264.1 444.8 -264.9 440.9Q-263.4 445.8 -262.5 450.7ZM-262.5 450.7Q-260.9 445.4 -260.4 441.8Q-260.4 446.2 -259.9 450.7Z"
            />
            <path
              style={{ animationDelay: "-6.3s" }}
              d="M-236.2 441Q-234.1 433.7 -232.2 428.8Q-233.8 434.9 -233.6 441ZM-233.6 441Q-231.9 432.6 -231.1 427Q-231.5 434 -231 441ZM-231 441Q-229 432.1 -227.4 426.2Q-228.6 433.6 -228.4 441ZM-228.4 441Q-226.5 436.2 -225.2 432.9Q-226.1 437 -225.8 441Z"
            />
            <path
              style={{ animationDelay: "-6.2s" }}
              d="M-186.5 426.8Q-184 419.5 -181.2 414.6Q-183.8 420.7 -183.9 426.8ZM-183.9 426.8Q-181.3 421 -178.4 417.2Q-181.1 422 -181.3 426.8ZM-181.3 426.8Q-180.3 422.4 -181.1 419.5Q-179.6 423.1 -178.7 426.8ZM-178.7 426.8Q-176.4 421 -174 417Q-176.1 421.9 -176.1 426.8ZM-176.1 426.8Q-174 417.8 -172.2 411.7Q-173.7 419.3 -173.5 426.8Z"
            />
            <path
              style={{ animationDelay: "-6.2s" }}
              d="M-139.3 415.2Q-137.1 408.1 -135.1 403.4Q-136.8 409.3 -136.7 415.2ZM-136.7 415.2Q-134.5 410 -132.3 406.5Q-134.2 410.9 -134.1 415.2ZM-134.1 415.2Q-132.3 407.3 -131.1 402Q-131.8 408.6 -131.5 415.2Z"
            />
            <path
              style={{ animationDelay: "-6.1s" }}
              d="M-80.9 401.1Q-78.9 396.7 -77 393.8Q-78.5 397.5 -78.3 401.1ZM-78.3 401.1Q-76.5 394.1 -75.2 389.5Q-76.1 395.3 -75.7 401.1ZM-75.7 401.1Q-73.8 393.2 -72.1 387.9Q-73.4 394.5 -73.1 401.1Z"
            />
            <path
              style={{ animationDelay: "-6.1s" }}
              d="M-56 394.9Q-53.7 385.4 -51.4 379Q-53.4 386.9 -53.4 394.9ZM-53.4 394.9Q-51.6 387 -50.5 381.7Q-51.2 388.3 -50.8 394.9ZM-50.8 394.9Q-48.9 389.5 -47.5 385.9Q-48.5 390.4 -48.2 394.9ZM-48.2 394.9Q-46.6 387.6 -46.1 382.8Q-46.1 388.8 -45.6 394.9ZM-45.6 394.9Q-43.3 390.5 -40.9 387.7Q-43 391.3 -43 394.9Z"
            />
            <path
              style={{ animationDelay: "-6s" }}
              d="M-7.8 384.6Q-5.7 378.7 -3.8 374.8Q-5.4 379.7 -5.2 384.6ZM-5.2 384.6Q-3.4 375.3 -2.3 369.2Q-3 376.9 -2.6 384.6ZM-2.6 384.6Q-1.5 377.1 -1.9 372Q-0.8 378.3 0 384.6ZM0 384.6Q1.6 379.1 2.2 375.4Q2.1 380 2.6 384.6ZM2.6 384.6Q3.4 378.1 2.4 373.7Q4.2 379.2 5.2 384.6Z"
            />
            <path
              style={{ animationDelay: "-5.9s" }}
              d="M37.5 375.7Q38.4 367 37.5 361.2Q39.1 368.4 40.1 375.7ZM40.1 375.7Q42 369.9 43.3 366Q42.4 370.9 42.7 375.7ZM42.7 375.7Q44 369.2 44.1 364.9Q44.6 370.3 45.3 375.7ZM45.3 375.7Q46.2 370 45.2 366.1Q46.9 370.9 47.9 375.7ZM47.9 375.7Q49.4 369.5 50 365.4Q50 370.6 50.5 375.7Z"
            />
            <path
              style={{ animationDelay: "-5.9s" }}
              d="M86.4 367.2Q87.9 360 88.5 355.3Q88.5 361.2 89 367.2ZM89 367.2Q91.4 359.6 93.9 354.6Q91.6 360.9 91.6 367.2ZM91.6 367.2Q93.2 357.9 93.9 351.7Q93.7 359.4 94.2 367.2ZM94.2 367.2Q96.7 358.5 99.6 352.7Q96.9 359.9 96.8 367.2Z"
            />
            <path
              style={{ animationDelay: "-5.8s" }}
              d="M134.4 359.3Q135.3 351.7 134.3 346.7Q136.1 353 137 359.3ZM137 359.3Q137.9 353.6 136.7 349.8Q138.6 354.5 139.6 359.3ZM139.6 359.3Q140.6 350.6 139.8 344.8Q141.3 352 142.2 359.3ZM142.2 359.3Q144.2 353.8 145.7 350.2Q144.6 354.8 144.8 359.3Z"
            />
            <path
              style={{ animationDelay: "-5.8s" }}
              d="M169.3 354.3Q171.4 349.4 173.3 346.1Q171.7 350.2 171.9 354.3ZM171.9 354.3Q173.8 348.5 175.1 344.6Q174.2 349.4 174.5 354.3ZM174.5 354.3Q175.3 346.1 174.1 340.5Q176 347.4 177.1 354.3Z"
            />
            <path
              style={{ animationDelay: "-5.7s" }}
              d="M220.7 347.1Q223.2 338.7 226 333.2Q223.4 340.1 223.3 347.1ZM223.3 347.1Q224.4 342.5 223.9 339.4Q225.1 343.3 225.9 347.1ZM225.9 347.1Q228.5 342.7 231.3 339.7Q228.7 343.4 228.5 347.1ZM228.5 347.1Q229.8 340.3 229.7 335.8Q230.4 341.4 231.1 347.1ZM231.1 347.1Q233.4 340.1 235.6 335.4Q233.7 341.2 233.7 347.1Z"
            />
            <path
              style={{ animationDelay: "-5.3s" }}
              d="M582.9 324Q584.8 316.2 586.2 310.9Q585.2 317.5 585.5 324ZM585.5 324Q587.9 319 590.6 315.6Q588.2 319.8 588.1 324ZM588.1 324Q590 314.4 591.3 308Q590.4 316 590.7 324ZM590.7 324Q591.7 315.9 591.2 310.5Q592.4 317.3 593.3 324ZM593.3 324Q594.3 315 593.8 309Q595 316.5 595.9 324Z"
            />
            <path
              style={{ animationDelay: "-5.3s" }}
              d="M620.6 324.1Q622.2 317.7 622.9 313.3Q622.7 318.7 623.2 324.1ZM623.2 324.1Q624.8 314.6 625.4 308.3Q625.3 316.2 625.8 324.1ZM625.8 324.1Q627.7 317 629.3 312.2Q628.1 318.2 628.4 324.1ZM628.4 324.1Q629.5 319.4 628.9 316.2Q630.1 320.2 631 324.1ZM631 324.1Q633.3 318.9 635.5 315.5Q633.5 319.8 633.6 324.1Z"
            />
            <path
              style={{ animationDelay: "-5.2s" }}
              d="M658 324.7Q659 317.6 658.3 312.9Q659.7 318.8 660.6 324.7ZM660.6 324.7Q662.3 317.9 663.2 313.4Q662.8 319.1 663.2 324.7ZM663.2 324.7Q665 320.5 666 317.6Q665.4 321.2 665.8 324.7ZM665.8 324.7Q667.4 316.1 667.9 310.4Q667.9 317.5 668.4 324.7ZM668.4 324.7Q669.3 319.4 668.3 315.8Q670 320.3 671 324.7Z"
            />
            <path
              style={{ animationDelay: "-5.2s" }}
              d="M706.9 326.1Q709.2 321.2 711.4 318Q709.5 322.1 709.5 326.1ZM709.5 326.1Q711.9 321.8 714.5 319Q712.2 322.6 712.1 326.1ZM712.1 326.1Q714.5 318.1 717 312.7Q714.7 319.4 714.7 326.1ZM714.7 326.1Q716.7 318.3 718.3 313.1Q717.1 319.6 717.3 326.1Z"
            />
            <path
              style={{ animationDelay: "-5.1s" }}
              d="M762.8 328.7Q764.4 320.9 765.1 315.6Q764.9 322.2 765.4 328.7ZM765.4 328.7Q766.4 324.5 765.7 321.7Q767.1 325.2 768 328.7ZM768 328.7Q768.9 324 767.9 320.9Q769.6 324.8 770.6 328.7Z"
            />
            <path
              style={{ animationDelay: "-5.1s" }}
              d="M806.4 331.5Q807.8 326.1 808 322.5Q808.3 327 809 331.5ZM809 331.5Q810.2 323.7 809.9 318.6Q810.8 325 811.6 331.5ZM811.6 331.5Q813.6 325.9 815.4 322.3Q814 326.9 814.2 331.5Z"
            />
            <path
              style={{ animationDelay: "-5s" }}
              d="M855.3 335.6Q856.4 326.7 855.9 320.8Q857 328.2 857.9 335.6ZM857.9 335.6Q859.6 329.9 860.7 326.1Q860.1 330.8 860.5 335.6ZM860.5 335.6Q862.3 329.2 863.5 324.9Q862.7 330.2 863.1 335.6ZM863.1 335.6Q864.8 329.2 865.9 324.9Q865.3 330.2 865.7 335.6ZM865.7 335.6Q868 326.6 870.3 320.6Q868.2 328.1 868.3 335.6Z"
            />
            <path
              style={{ animationDelay: "-4.9s" }}
              d="M896.4 339.3Q898.5 329.9 900.4 323.6Q898.9 331.5 899 339.3ZM899 339.3Q900.2 330.1 900 323.9Q900.9 331.6 901.6 339.3ZM901.6 339.3Q904.1 329.9 906.7 323.7Q904.3 331.5 904.2 339.3ZM904.2 339.3Q906 331.3 907.2 325.9Q906.5 332.6 906.8 339.3Z"
            />
            <path
              style={{ animationDelay: "-4.9s" }}
              d="M943.2 344.6Q944.8 339.4 945.6 336Q945.3 340.3 945.8 344.6ZM945.8 344.6Q947.9 338 949.9 333.6Q948.2 339.1 948.4 344.6ZM948.4 344.6Q950.4 336.4 952 330.9Q950.7 337.7 951 344.6ZM951 344.6Q951.7 337.1 950.5 332.1Q952.5 338.3 953.6 344.6ZM953.6 344.6Q955.7 338.8 957.6 334.9Q956 339.8 956.2 344.6Z"
            />
            <path
              style={{ animationDelay: "-4.8s" }}
              d="M990.8 350.3Q993.3 343.1 995.9 338.3Q993.5 344.3 993.4 350.3ZM993.4 350.3Q995.9 346 998.6 343.2Q996.1 346.7 996 350.3ZM996 350.3Q997.8 342.5 998.8 337.3Q998.2 343.8 998.6 350.3Z"
            />
            <path
              style={{ animationDelay: "-4.8s" }}
              d="M1043.5 358.1Q1044.4 349 1043.3 342.9Q1045.1 350.5 1046.1 358.1ZM1046.1 358.1Q1047.5 349.9 1047.8 344.4Q1048.1 351.2 1048.7 358.1ZM1048.7 358.1Q1049.6 350.2 1048.7 344.8Q1050.3 351.5 1051.3 358.1ZM1051.3 358.1Q1052.2 351.7 1051.3 347.4Q1052.9 352.8 1053.9 358.1ZM1053.9 358.1Q1055.3 352.3 1055.6 348.4Q1055.9 353.3 1056.5 358.1Z"
            />
            <path
              style={{ animationDelay: "-4.7s" }}
              d="M1081.5 364Q1083 359.7 1083.4 356.8Q1083.5 360.4 1084.1 364ZM1084.1 364Q1086.3 357.5 1088.4 353.2Q1086.6 358.6 1086.7 364ZM1086.7 364Q1087.6 355.3 1086.5 349.6Q1088.3 356.8 1089.3 364ZM1089.3 364Q1091.1 357.4 1092.2 353Q1091.5 358.5 1091.9 364Z"
            />
            <path
              style={{ animationDelay: "-4.7s" }}
              d="M1130.4 372.2Q1131.9 367.4 1132.3 364.1Q1132.4 368.2 1133 372.2ZM1133 372.2Q1134.2 367.8 1134.1 364.8Q1134.9 368.5 1135.6 372.2ZM1135.6 372.2Q1136.7 364.4 1136.2 359.2Q1137.3 365.7 1138.2 372.2Z"
            />
            <path
              style={{ animationDelay: "-4.6s" }}
              d="M1186.7 383.5Q1187.8 376.3 1187.2 371.5Q1188.5 377.5 1189.3 383.5ZM1189.3 383.5Q1191.4 377 1193 372.7Q1191.7 378.1 1191.9 383.5ZM1191.9 383.5Q1193.5 377.8 1194 373.9Q1194 378.7 1194.5 383.5ZM1194.5 383.5Q1196 377.6 1196.4 373.7Q1196.5 378.6 1197.1 383.5ZM1197.1 383.5Q1197.9 378.2 1196.7 374.7Q1198.7 379.1 1199.7 383.5Z"
            />
            <path
              style={{ animationDelay: "-4.6s" }}
              d="M1221.5 390.5Q1222.3 382.7 1221.2 377.6Q1223.1 384 1224.1 390.5ZM1224.1 390.5Q1225 381.2 1224.1 375Q1225.7 382.7 1226.7 390.5ZM1226.7 390.5Q1228.8 385.7 1230.5 382.5Q1229.1 386.5 1229.3 390.5ZM1229.3 390.5Q1231.3 382.6 1232.9 377.3Q1231.7 383.9 1231.9 390.5Z"
            />
            <path
              style={{ animationDelay: "-4.5s" }}
              d="M1265.9 400.6Q1267.1 396.1 1266.9 393.1Q1267.7 396.9 1268.5 400.6ZM1268.5 400.6Q1269.9 395.5 1270.2 392.1Q1270.5 396.4 1271.1 400.6ZM1271.1 400.6Q1272.2 394.7 1271.8 390.7Q1272.9 395.7 1273.7 400.6ZM1273.7 400.6Q1274.7 396.2 1274.1 393.3Q1275.4 397 1276.3 400.6ZM1276.3 400.6Q1278.8 393.7 1281.6 389Q1279 394.8 1278.9 400.6Z"
            />
            <path
              style={{ animationDelay: "-4.5s" }}
              d="M1298.4 408Q1299.4 400.4 1298.7 395.3Q1300.1 401.7 1301 408ZM1301 408Q1303 398.8 1304.6 392.7Q1303.4 400.4 1303.6 408ZM1303.6 408Q1306.1 399.9 1308.7 394.5Q1306.3 401.2 1306.2 408ZM1306.2 408Q1307.2 400.1 1306.6 394.8Q1307.9 401.4 1308.8 408Z"
            />
            <path
              style={{ animationDelay: "-4.4s" }}
              d="M1337.5 417.7Q1338.5 412 1337.9 408.2Q1339.2 413 1340.1 417.7ZM1340.1 417.7Q1342.3 411.3 1344.4 407.1Q1342.6 412.4 1342.7 417.7ZM1342.7 417.7Q1344.7 410.1 1346.3 404.9Q1345.1 411.3 1345.3 417.7ZM1345.3 417.7Q1347.6 409.1 1349.9 403.4Q1347.9 410.6 1347.9 417.7Z"
            />
            <path
              style={{ animationDelay: "-4.4s" }}
              d="M1383.1 429.4Q1385.6 423.4 1388.4 419.3Q1385.8 424.4 1385.7 429.4ZM1385.7 429.4Q1387.8 421.6 1389.6 416.4Q1388.1 422.9 1388.3 429.4ZM1388.3 429.4Q1389.8 420.7 1390.2 414.9Q1390.3 422.2 1390.9 429.4Z"
            />
            <path
              style={{ animationDelay: "-4.3s" }}
              d="M1433.9 444.1Q1434.7 437 1433.5 432.3Q1435.5 438.2 1436.5 444.1ZM1436.5 444.1Q1437.3 436.9 1436 432.1Q1438.1 438.1 1439.1 444.1ZM1439.1 444.1Q1440.8 437.1 1441.6 432.5Q1441.3 438.3 1441.7 444.1ZM1441.7 444.1Q1442.8 437.8 1442.2 433.6Q1443.5 438.9 1444.3 444.1Z"
            />
            <path
              style={{ animationDelay: "-4.3s" }}
              d="M1478.1 457Q1479.1 449.9 1478.2 445.2Q1479.8 451.1 1480.7 457ZM1480.7 457Q1482.9 452.7 1484.9 449.8Q1483.2 453.4 1483.3 457ZM1483.3 457Q1485.6 449.8 1487.7 444.9Q1485.9 451 1485.9 457Z"
            />
            <path
              style={{ animationDelay: "-4.2s" }}
              d="M1530.7 474.6Q1533 466.4 1535.2 460.9Q1533.2 467.7 1533.3 474.6ZM1533.3 474.6Q1535.7 468.3 1538.2 464.1Q1535.9 469.3 1535.9 474.6ZM1535.9 474.6Q1537.3 468.4 1537.6 464.2Q1537.9 469.4 1538.5 474.6ZM1538.5 474.6Q1539.4 470.2 1538.5 467.3Q1540.1 470.9 1541.1 474.6ZM1541.1 474.6Q1541.9 469.8 1540.8 466.7Q1542.7 470.6 1543.7 474.6Z"
            />
            <path
              style={{ animationDelay: "-4.2s" }}
              d="M1576.3 490Q1577.1 484.7 1575.9 481.2Q1577.9 485.6 1578.9 490ZM1578.9 490Q1580.9 485.6 1582.6 482.6Q1581.3 486.3 1581.5 490ZM1581.5 490Q1583.9 480.6 1586.3 474.3Q1584.1 482.2 1584.1 490ZM1584.1 490Q1586.6 481.4 1589.3 475.6Q1586.8 482.8 1586.7 490ZM1586.7 490Q1588.5 481.8 1589.5 476.4Q1588.9 483.2 1589.3 490Z"
            />
            <path
              style={{ animationDelay: "-4.1s" }}
              d="M1626 506.8Q1627.6 500.7 1628.3 496.6Q1628.1 501.7 1628.6 506.8ZM1628.6 506.8Q1630.3 499.8 1631.2 495.1Q1630.8 500.9 1631.2 506.8ZM1631.2 506.8Q1633.1 499.4 1634.5 494.5Q1633.5 500.6 1633.8 506.8Z"
            />
            <path
              style={{ animationDelay: "-4s" }}
              d="M1666.5 523Q1668.8 516.9 1671.2 512.9Q1669.1 517.9 1669.1 523ZM1669.1 523Q1670 518.7 1668.9 515.8Q1670.7 519.4 1671.7 523ZM1671.7 523Q1674.2 515.2 1677.1 509.9Q1674.4 516.5 1674.3 523ZM1674.3 523Q1675.1 517.7 1673.9 514.1Q1675.9 518.5 1676.9 523ZM1676.9 523Q1677.7 517.6 1676.7 514Q1678.5 518.5 1679.5 523Z"
            />
            <path
              style={{ animationDelay: "-4s" }}
              d="M1707.7 539.1Q1709.2 531.6 1709.6 526.6Q1709.7 532.8 1710.3 539.1ZM1710.3 539.1Q1711.1 530.3 1710 524.5Q1711.9 531.8 1712.9 539.1ZM1712.9 539.1Q1715.2 530.4 1717.6 524.6Q1715.5 531.8 1715.5 539.1ZM1715.5 539.1Q1716.9 532.5 1717 528.1Q1717.4 533.6 1718.1 539.1ZM1718.1 539.1Q1720 533.8 1721.4 530.2Q1720.4 534.7 1720.7 539.1Z"
            />
            <path
              style={{ animationDelay: "-4s" }}
              d="M1739.4 550.9Q1740.3 543.2 1739.4 538Q1741 544.4 1742 550.9ZM1742 550.9Q1744.4 543.7 1747 538.8Q1744.6 544.9 1744.6 550.9ZM1744.6 550.9Q1747 546.6 1749.5 543.7Q1747.2 547.3 1747.2 550.9Z"
            />
          </g>
          <g>
            <g transform="translate(242 156)">
              <g className="ns-fall">
                <path
                  className="ns-leaf-1"
                  d="M-5 0C-2.5 -2.6 2 -2.6 5 0C2 2.6 -2.5 2.6 -5 0Z"
                />
              </g>
            </g>
            <g transform="translate(222 186)">
              <g className="ns-fall ns-fall-1">
                <path
                  className="ns-leaf-2"
                  d="M-5 0C-2.5 -2.6 2 -2.6 5 0C2 2.6 -2.5 2.6 -5 0Z"
                />
              </g>
            </g>
            <g transform="translate(252 206)">
              <g className="ns-fall ns-fall-2">
                <path
                  className="ns-leaf-3"
                  d="M-5 0C-2.5 -2.6 2 -2.6 5 0C2 2.6 -2.5 2.6 -5 0Z"
                />
              </g>
            </g>
            <g transform="translate(202 166)">
              <g className="ns-fall ns-fall-3">
                <path
                  className="ns-leaf-1"
                  d="M-5 0C-2.5 -2.6 2 -2.6 5 0C2 2.6 -2.5 2.6 -5 0Z"
                />
              </g>
            </g>
          </g>
        </g>
      </svg>
    </NightScenePlayer>
  )
}
