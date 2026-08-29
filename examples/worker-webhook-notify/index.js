/**
 * ToukaCloud Bot (worker) のテスト用サンプル — Webhook 通知。
 *
 * **Bot トークンも OAuth も要りません。** Discord の
 * サーバー設定 → 連携サービス → ウェブフック で URL を 1 つ作るだけで、
 * 実際にメッセージが届くところまで確認できます。
 *
 * ## これで確認できること (プラットフォームの経路をひととおり通る)
 *
 *   - 依存 install     … dayjs を 1 つだけ使う (init コンテナ + キャッシュ PVC)
 *   - 環境変数         … WEBHOOK_URL を process.env から読む
 *   - 外向き通信       … HTTPS POST (egress)
 *   - 常駐             … setInterval で動き続ける
 *   - 目に見える結果   … Discord にメッセージが届く
 *
 * ## WEBHOOK_URL 未設定でも起動します (dry-run)
 *
 * `examples/discord-bot` は未設定なら exit 1 しますが、こちらは
 * **テスト用なので落とさず「送るはずだった内容」をログに出す**。
 * 設定なしでも「Bot が常駐する」ことだけは確認できるようにするためです。
 */

const dayjs = require('dayjs');

const WEBHOOK_URL = process.env.WEBHOOK_URL || '';
const INTERVAL_MS = Number(process.env.INTERVAL_MS || 5 * 60_000);
const LABEL = process.env.BOT_LABEL || 'toukacloud-bot';

const dryRun = WEBHOOK_URL === '';
if (dryRun) {
  console.warn('WEBHOOK_URL が未設定です。送信せずログにだけ出します (dry-run)');
}

async function send(content) {
  const line = `[${dayjs().format('YYYY-MM-DD HH:mm:ss')}] ${content}`;
  if (dryRun) {
    console.log('(dry-run)', line);
    return;
  }
  try {
    const res = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ content: `**${LABEL}**: ${line}` }),
      // 応答が返らないまま次の周期が重なるのを防ぐ。
      signal: AbortSignal.timeout(10_000),
    });
    // Discord の webhook は成功時 204 (本文なし)。
    if (!res.ok) {
      console.error('webhook failed', res.status, (await res.text()).slice(0, 200));
      return;
    }
    console.log('sent:', line);
  } catch (err) {
    // ここで throw すると unhandledRejection でプロセスが落ちます。
    // 一時的な失敗で常駐を止めない。
    console.error('send failed', err?.message ?? err);
  }
}

const started = dayjs();
console.log(`started at ${started.toISOString()} / interval ${INTERVAL_MS}ms`);

send('起動しました');
setInterval(() => {
  const uptimeMin = dayjs().diff(started, 'minute');
  send(`稼働中 (${uptimeMin} 分経過)`);
}, INTERVAL_MS);

process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down');
  process.exit(0);
});
