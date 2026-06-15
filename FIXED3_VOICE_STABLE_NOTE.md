# FIXED3 Voice Stable

本版修正 AI 語音與文字不一致／朗讀扭曲的問題：

- 朗讀前會先取消上一段語音，避免重疊。
- 朗讀文字與畫面文字使用同一份 AI reply。
- 優先選擇 zh-TW / zh-Hant / Mandarin / Chinese 語音。
- 加入「朗讀文字預覽」。
- 加入「自動朗讀」開關。
- 加入「停止朗讀」按鈕。

注意：
此版本仍使用瀏覽器內建 Web Speech API。若使用者裝置沒有穩定的中文語音包，語音品質仍會受裝置影響。正式商業級語音可於後續升級 OpenAI TTS 或 Azure Speech。
