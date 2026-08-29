/**
 * web-hello — ToukaCloud の Web サービスが動くことを確認する最小サンプル。
 *
 * **依存ゼロ** (Node の標準モジュールだけ)。npm install が要らないので、
 * ビルドが速く、依存の脆弱性でイメージが弾かれることもない。
 */

const http = require('http');

// **ポートは env から読む。** プラットフォームは作成時に指定した
// containerPort へ接続する。ここを固定値にすると、画面で別のポートを
// 指定したときに繋がらない。
const PORT = Number(process.env.PORT || 3000);

// **必ず 0.0.0.0 で待ち受ける。** `localhost` / `127.0.0.1` にすると
// コンテナの中からしか繋がらず、外からは「起動しているのに応答しない」
// という一番分かりにくい壊れ方をする。
const HOST = '0.0.0.0';

const startedAt = new Date();

/** 値を伏せる。env をそのまま出すと資格情報が画面に出てしまう。 */
const mask = (key, value) => {
  if (/PASS|SECRET|TOKEN|KEY|URL/i.test(key)) {
    return value ? `***(${value.length} 文字)` : '';
  }
  return value;
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  // ヘルスチェック用。プラットフォームは probe を張らないが、
  // 自分で疎通を確かめるときに使える。
  if (url.pathname === '/healthz') {
    res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('ok');
    return;
  }

  // 環境変数の確認用。**DB を連携したときに何が渡っているか**を見る。
  if (url.pathname === '/env') {
    const shown = Object.keys(process.env)
      .filter((k) => /^(PORT|NODE_ENV|DATABASE_|APP_)/.test(k))
      .sort()
      .map((k) => `${k}=${mask(k, process.env[k])}`)
      .join('\n');
    res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
    res.end(shown || '(表示対象の環境変数はありません)');
    return;
  }

  const uptime = Math.floor((Date.now() - startedAt.getTime()) / 1000);
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(`<!doctype html>
<meta charset="utf-8">
<title>web-hello</title>
<body style="font-family:system-ui;max-width:40rem;margin:4rem auto;line-height:1.7">
  <h1>web-hello</h1>
  <p>ToukaCloud 上で動いています。</p>
  <ul>
    <li>起動時刻: ${startedAt.toISOString()}</li>
    <li>稼働時間: ${uptime} 秒</li>
    <li>受け取ったホスト: ${req.headers.host}</li>
  </ul>
  <p><a href="/healthz">/healthz</a> — ヘルスチェック<br>
     <a href="/env">/env</a> — 渡っている環境変数 (値は伏字)</p>
</body>`);
});

server.listen(PORT, HOST, () => {
  console.log(`listening on ${HOST}:${PORT}`);
});

// **SIGTERM で終了する。** 受け取らないと停止・更新のたびに強制終了まで
// 30 秒待たされる。デプロイが遅いと感じたら大抵ここ。
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down');
  server.close(() => process.exit(0));
});
