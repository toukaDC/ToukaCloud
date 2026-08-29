/**
 * ToukaCloud Bot (worker) の動作確認用サンプル。
 *
 * **依存ゼロ・環境変数ゼロ**で動くように作ってあります。取得元 (Git / 直接編集)
 * のどちらでも、これを置けば「稼働中」になってログが出ます。
 *
 * 起動されるのはリポジトリ直下の index.js です (/app/src/index.js にマウント)。
 */

const started = new Date();
const label = process.env.BOT_LABEL || 'worker-hello';

console.log(`[${label}] started at ${started.toISOString()}`);
console.log(`[${label}] node ${process.version}`);

// **常駐させるのが要点。** プロセスが終了すると Pod が再起動を繰り返し、
// 画面の「再起動回数」が増え続けます (Bot には URL も probe も無いので、
// 動いていることはログと再起動回数でしか分かりません)。
setInterval(() => {
  const uptimeSec = Math.floor((Date.now() - started.getTime()) / 1000);
  console.log(`[${label}] alive ${uptimeSec}s`);
}, 30_000);

process.on('SIGTERM', () => {
  console.log(`[${label}] SIGTERM received, shutting down`);
  process.exit(0);
});
