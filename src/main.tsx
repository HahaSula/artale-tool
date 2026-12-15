import { createRoot } from "react-dom/client";
import Calculator from "./tools/exp-calculator/CalculatorPage";
import "./style.css";

function Forest() {
  return (
    <svg viewBox="0 0 420 140" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#514890" />
          <stop offset="1" stopColor="#ffad99" />
        </linearGradient>
        <path
          id="tree"
          d="M0 0h4v7h4v7h4v6H8v4h5v6h5v6h-6v4h6v6h5v6H5v10h-6V52h-18v-6h5v-6h5v-4h-5v-6h5v-6h5v-4h-5v-6h5V7h4Z"
        />
      </defs>
      <g shapeRendering="crispEdges">
        <path fill="url(#sky)" d="M0 0h420v140H0z" />
        <path
          fill="#ffe3a0"
          d="M276 28h24v4h8v8h4v24h-4v8h-8v4h-24v-4h-8v-8h-4V40h4v-8h8z"
        />
        {Array.from({ length: 26 }, (_, i) => (
          <path
            key={i}
            transform={`translate(${(i * 73) % 417} ${(i * 43) % 67})`}
            stroke="#ffedd5"
            d={i % 4 ? "M0 0h2" : "M-3 0h7M0 -3v7"}
          />
        ))}
        {[0, 1, 2].map((k) => (
          <g key={k} fill={["#635990", "#383969", "#1b223f"][k]}>
            {Array.from({ length: 44 }, (_, i) => {
              const y =
                Math.round(
                  16 +
                    5 * k +
                    4 * Math.sin(i * 0.31 + k) +
                    2 * Math.cos(i * 0.6),
                ) * 4;
              return <rect key={i} x={i * 10} y={y} width="10" height="110" />;
            })}
            {Array.from({ length: 22 }, (_, i) => (
              <use
                key={i}
                href="#tree"
                transform={`translate(${i * 19 + k * 9} ${86 + k * 13 - 15 * Math.cos(i * 0.5 + k)}) scale(${0.28 + k * 0.18})`}
              />
            ))}
          </g>
        ))}
        <path fill="#101628" d="M0 120h180v-8h60v-6h88v6h92v28H0z" />
        <path fill="#66d9ab" d="M180 112h60v-6h88v6h48v5h-54v-5h-76v6h-66z" />
        <g transform="translate(254 54) scale(2)">
          <path
            fill="#191a36"
            d="M7 0h12v2h4v4h3v5h2v7h-5v7h-3v2H6v-2H4v-7H0v-7h2V6h2V3h3z"
          />
          <path fill="#ff9260" d="M8 2h10v2h4v3h2v5h2v4H2v-4h2V7h2V4h2z" />
          <path
            fill="#fff0c7"
            d="M7 6h5v5H7zM17 4h3v4h-3zM20 12h4v3h-4zM6 18h15v6h-3v1H8v-1H6z"
          />
          <path fill="#282039" d="M9 19h2v3H9zM16 19h2v3h-2z" />
        </g>
        {[40, 130, 365, 397].map((x) => (
          <use
            key={x}
            href="#tree"
            fill="#11192f"
            transform={`translate(${x} ${x % 2 ? 15 : 43}) scale(1.7)`}
          />
        ))}
      </g>
    </svg>
  );
}
const root = createRoot(document.getElementById("root")!);
function render() {
  const tool = location.hash === "#/tools/exp-calculator";
  root.render(
    <>
      <header>
        <nav>
          <a href="#/">
            <i>✦</i> Artale <span>Toolbox</span>
          </a>
          <a href="https://github.com/HahaSula/artale-tool">GitHub ↗</a>
        </nav>
      </header>
      <main>
        <section className="hero">
          <Forest />
          <div>
            <small>ARTALE　/　{tool ? "EXP CALCULATOR" : "PLAYER TOOLS"}</small>
            <h1>{tool ? "經驗效率計算器" : "Artale 玩家工具箱"}</h1>
            <p>
              {tool
                ? "調整經驗加成，即時比較組隊任務與野外打怪效率。"
                : "為你的冒險規劃練等路線。"}
            </p>
          </div>
        </section>
        {tool ? (
          <Calculator />
        ) : (
          <a className="card entry" href="#/tools/exp-calculator">
            <h2>經驗效率計算器　→</h2>
            比較組隊任務與野外打怪的每分鐘經驗值，找出適合你的練等方式。
          </a>
        )}
        <footer>
          本工具為非官方 Artale 玩家工具，結果依據玩家實測及倍率模型推算。
        </footer>
      </main>
    </>,
  );
  window.scrollTo(0, 0);
}
window.onhashchange = render;
render();
