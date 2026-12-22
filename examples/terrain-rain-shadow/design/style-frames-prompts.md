# 风格样帧记录 · 山河图志

- 工具：Qoder ImageGen
- 生成日期：2026-12-22
- 尺寸：1792×1024（16:9）
- 说明：样帧仅作视觉方向与令牌提取参考，不嵌入离线单文件页面；生成图带工具默认水印，不纳入开源仓库分发。

## 帧 A · 宏观地形主视图

- 文件：`frame-a-macro.png`
- 提示词：

```text
16:9 cinematic visual target frame for a natural-geography interactive terrain sandbox; satellite documentary cinematography meets museum cartography and natural-history engraving; not a poster, no text, no watermark, no collage. A vast continental relief map seen from a high oblique satellite angle, filling almost the whole frame: deep teal ocean along the left 22% with layered depth, pale surf and a curved sandy coastline; a lush emerald river valley in the center with dense clustered forest patches and a winding luminous river with sandbars; golden-ochre dry steppe and low plateau on the right with subtle erosion patterns; rolling hills and a few distant snow-dusted ridges in the upper background; drifting cloud shadows and wispy cloud bands; warm low sunlight from the upper-left raking across the terrain so every ridge has a lit warm face, a cool slate-brown shadow face and a soft cast shadow; delicate pale contour lines subtly visible across the central plain; light film grain and gentle atmospheric haze. Palette: deep teal #0E2B36, emerald #2C5A3C, grass green #4E7A46, dry ochre #B58B52, snow #ECE8DC, tiny amber #E8B464 accents. Minimal unobtrusive UI suggestion only: a small dark-teal title block top-left with a thin rule and abstract placeholder lines, a slim pale scale bar bottom-left, one small ghost button bottom-right. Rich layered gradients, realistic relief shading, crisp terrain detail, restrained and elegant. No dashboard, no charts, no glassmorphism, no neon, no purple, no low-poly, no cartoon, no icons, no emoji, no readable text, no watermark.
```

## 帧 B · 造山雨影招牌瞬间（以帧 A 为参考图）

- 文件：`frame-b-rain-shadow.png`
- 提示词：

```text
Keep the exact palette, upper-left warm sunlight, material, atmospheric haze and film grain of the first image; same continent and same river valley, now showing the signature moment of a terrain-sculpting sandbox in a closer high-oblique view. In the center of the green valley, a newly raised young mountain range curves along a diagonal ridge; its ridge line is crisp and geological, west (left) faces glow with warm sunlit rock and snow caps, east (right) faces fall into cool slate-brown shadow with long cast shadows; snowline breaks into bare grey-brown rock #7D7668 and foothills with layered ridges. To the west of the ridge, heavy blue-grey rain clouds gather and fine diagonal rain streaks fall onto deep emerald slopes; to the east, the grassland visibly transitions into golden-ochre dry steppe #B58B52 and the winding river narrows. Keep the tiny dark title block top-left, a slim pale scale bar with small legend chips bottom-left, one small ghost button bottom-right, and a single subtle bottom-center status line placeholder (abstract marks, no readable text). Rich layered gradients, crisp illuminated and shadowed faces, delicate clouds, restrained museum-quality cartography. No dashboard, no charts, no glassmorphism, no neon, no purple, no low-poly, no cartoon, no emoji, no watermark, no readable text.
```

## 提取到实现令牌的规则

| 样帧观察 | 写入 `style-tokens.md` 的参数 |
|---|---|
| 左上海洋深青、近岸浅青与浪花带 | 海 3 档渐变 `#3D8C8C → #174754 → #0E2B36` + 浅滩 `#CFE3D6` 细浪花线 |
| 西侧植被深绿、东侧金褐，过渡自然 | 草原/森林按 x 与噪声混合 `#4E7A46/#2C5A3C → #8FA35C → #B58B52/#D0B278` |
| 山脊西坡受光暖、东坡背阴冷且带投影 | 光照方向 `(-0.62,-0.78)`；迎光遮挡采样变暗 ×0.62；偏移投影 `rgba(8,17,20,.30)`；山脊高光 `#FFF3D8` |
| 雪线破碎、裸岩与山麓渐变 | 雪线阈值 0.62 ± 0.035 噪声；0.22–0.62 裸岩 `#7D7668/#8A8272`；过渡带平滑插值 |
| 雨云厚重、雨幕斜落、背风侧干草发亮 | 2–3 团积云（#E4EEF0/#A9BEC6/#7C96A3/#435C68）+ 90–140 条斜雨丝；dryness 映射草色与河宽 |
| 深青 UI 退到边角、纸色比例尺/图例、细琥珀线 | 标题块、比例尺 0/50/100 km、4 项图例、右上风向、右下幽灵按钮、底部单行提示 |
