import Forest from "./Forest";
import { createRoot } from "react-dom/client";
import Calculator from "./tools/exp-calculator/CalculatorPage";
import "./style.css";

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
          <>
            <a className="card entry" href="#/tools/exp-calculator">
              <h2>經驗效率計算器　→</h2>
              比較組隊任務與野外打怪的每分鐘經驗值，找出適合你的練等方式。
            </a>
            <a
              className="card entry"
              style={{ marginTop: 16 }}
              href="./route.html"
            >
              <h2>練等路線規劃器　→</h2>
              逐段設定組隊任務與野外效率，比較全程耗時，找出最快組合。
            </a>
          </>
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
