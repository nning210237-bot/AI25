# TeachFlow AI Professional v1.0

AI × CBME × EPA × OSCE 智慧臨床教學平台

## 低成本正式版

此版本以「研究、UGY/PGY教學、院內試用」為目標，先採低成本架構：

- GitHub：免費
- Vercel：免費方案即可部署
- OpenAI API：依使用量付費
- 語音：使用瀏覽器 Web Speech API，不需額外語音服務費
- Database：目前使用記憶體資料層作為正式版雛形；後續可升級 Neon / Supabase PostgreSQL

## 已包含

### 教師端
- Dashboard
- AI Builder
- Prompt Center
- Case Library
- QR Course
- Analytics
- Voice Simulation

### 學員端
- 自主練習入口
- AI Voice Simulation
- 歷史紀錄雛形
- ILP入口

### AI功能
- OpenAI案例生成
- OpenAI題目生成
- AI語音模擬第一版
- AI即時回應
- AI評分
- EPA / ILP 回饋雛形

## 14大主題

成人嗓音評估、成人嗓音治療、兒童構音評估、兒童構音治療、兒童語言評估、兒童語言治療、成人語言評估、成人語言治療、成人言語評估、成人言語治療、成人吞嚥評估、成人吞嚥治療、兒童吞嚥評估、兒童吞嚥治療。

## 安裝

```bash
npm install
cp .env.example .env
npm run dev
```

## Vercel Environment Variables

```text
OPENAI_API_KEY
OPENAI_MODEL=gpt-4.1-mini
```

若未設定 `OPENAI_API_KEY`，系統會使用 fallback 示範內容，不會當掉。

## 主要測試頁面

```text
/dashboard
/teacher/builder
/voice-simulation
/prompt-center
/case-library
/courses
/analytics
```

## GitHub上傳注意

上傳到 GitHub 時，最外層必須直接看到：

```text
package.json
app/
components/
lib/
prisma/
public/
README.md
```

不要多包一層資料夾。
