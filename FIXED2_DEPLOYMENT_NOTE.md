# Deployment Fix 2

修正 Vercel TypeScript build error：

`Property 'aiRole' does not exist on type 'CaseItem'.`

修正位置：
`app/voice-simulation/page.tsx`

修正內容：
在 `CaseItem` 型別加入：

```ts
aiRole?: string;
```

請用本包完整覆蓋 GitHub 內容後重新 Deploy。
