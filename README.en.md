[한국어](README.md) | [English](README.en.md) | [简体中文](README.zh.md)

# Korean Web Mini Games

Four single-file web games that open directly in the browser with no installation. Just open the `index.html` in each folder.

| Folder | Game | One-line description |
|---|---|---|
| `sunjang-baduk/` | Sunjang Baduk | Traditional Korean Go that starts with 9 black and 8 white stones pre-placed on the 17 star points (hwajeom). Play against the computer (Monte Carlo search), play two-player on one device, with Sunjang-style and Chinese-style scoring |
| `firefly-garden/` | Firefly Garden | An arcade game where you collect pollen and avoid spiders before the light goes out |
| `crossroads-1866/` | Crossroads 1866 | A historical strategy game where you rule Joseon from 1866 to 1910, making decisions at each event and directing the Six Ministries (Yukjo) |
| `financial-empire/` | Financial Empire | A management and investment simulation where you grow from an individual investor to the top of the financial world (all stocks are fictional companies) |

## Running
```bash
# Any static server will do
python3 -m http.server 8000
# In the browser: http://localhost:8000/sunjang-baduk/ etc.
```
Most of them also work if you double-click the file to open it. Fonts are loaded from Google Fonts, so without an internet connection they are shown in a default font. Progress is saved in the browser's localStorage.

## Notes
- These games were originally made as Claude artifacts. Sunjang Baduk's "online match" and "Claude friend" difficulty only work inside a claude.ai artifact; in a regular browser a notice says they cannot be used. Playing against the computer (easy to strongest) and two-player on one device work anywhere.
- All companies and stocks in Financial Empire are made up and are not real investment advice.

## License
MIT License (`LICENSE`)
