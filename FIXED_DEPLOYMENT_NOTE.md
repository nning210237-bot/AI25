# Deployment Fix

已修正 Vercel build error：

`It looks like you're trying to use tailwindcss directly as a PostCSS plugin.`

修正方式：
- tailwindcss 固定為 3.4.17
- postcss 固定為 8.4.49
- autoprefixer 固定為 10.4.20
- postcss.config.mjs 使用 Tailwind v3 格式

請用本包完整覆蓋 GitHub 內容後重新 Deploy。
