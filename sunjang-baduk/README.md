# 순장바둑 · 목화자단기국 / Sunjang Baduk

Open `index.html` from this folder, or run `python3 -m http.server 8000` here and visit localhost:8000. Keep `board3d.js` and `i18n.js` alongside the page; neither a build step nor a CDN is needed for local matches. Use **유물 3D** to view the cabinet, drag to change the angle, or choose **평면 2D** for a top-down game. Both share the same match. With the board focused, arrow keys select an intersection; Enter or Space plays. Korean, Japanese (`ja`), Mainland Chinese (`zh-CN`), and Taiwanese Traditional Chinese (`zh-TW`) are selectable.

판 위의 19줄과 열일곱 화점, 목화 상감풍 장식, 붉은 자단색 상판, 다리와 서랍을 3D 좌표와 독자적인 그림으로 구현했습니다. **정확한 디지털 복제나 제작지 판정이 아닙니다.** 유물의 공식 표기 치수 49.0 × 48.8 × 12.7 cm는 기본 비례의 참고값입니다. 모형의 기본 시점에서 좌우 서랍이 열리고, 왼쪽에는 흑돌, 오른쪽에는 백돌을 담은 바둑통이 있습니다. 서랍 개폐와 바둑통은 게임 연출이며 유물 기구의 정확한 복제품은 아닙니다.

The existing AI, local two-player rules, starting arrangement, scoring choices and pass/undo rules are unchanged. Online play and the Claude-assisted difficulty retain their existing host-bridge requirement and are not supported by an ordinary static host. No source photograph, video, or sound assets are bundled.

## 참고 / References

- [Shōsōin treasure catalogue, 木画紫檀碁局 (North Storehouse 36)](https://shosoin.kunaicho.go.jp/treasures/?id=0000010084): dimensions, inlaid decoration, legs and drawer.
- [Academy of Korean Studies, 순장바둑](https://encykorea.aks.ac.kr/Article/E0031939): historical rules and the fixed opening.
- [Cyberoro](https://www.cyberoro.com/news/N_news_view.oro?num=517955) and [JoongAng](https://www.joongang.co.kr/article/11674623): reporting on provenance hypotheses and disagreements. [Related video](https://www.youtube.com/watch?v=32r8__bOb80) supplied as a reference, not embedded.

## 개발 검증 / Browser regression check

Use Node.js with Playwright installed in your development environment. Run `node smoke.cjs` from this folder (set `CHROMIUM` to select an existing Chromium binary, or install the browser with `npx playwright install chromium`). This tests direct-file and mobile-touch navigation without requiring a web server. The simulated mobile test is not a real-device compatibility claim.
