/**
 * ToukaCloud Bot (worker) のサンプル — Discord bot。
 *
 * リポジトリ直下の index.js が起動されます (/app/src/index.js としてマウント)。
 * 取得元に「Git から取得」を選んだ場合も、コードを貼る場合も同じです。
 *
 * 必要な環境変数:
 *   DISCORD_TOKEN … Discord Developer Portal で発行した Bot トークン (必須)
 *   PING_REPLY    … ping への返信文 (任意。既定 "pong")
 */

const { Client, GatewayIntentBits, Events } = require('discord.js');

const token = process.env.DISCORD_TOKEN;
const reply = process.env.PING_REPLY || 'pong';

// **未設定なら理由を出して終了する。** 黙って接続に失敗すると、画面には
// 「再起動を繰り返している」ことしか出ず、原因に辿り着けません。
if (!token) {
  console.error('DISCORD_TOKEN が設定されていません。設定タブの環境変数に追加してください');
  process.exit(1);
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages],
});

client.once(Events.ClientReady, (c) => {
  console.log('logged in as', c.user.tag);
});

client.on(Events.MessageCreate, (message) => {
  if (message.author.bot) return;
  if (message.content === 'ping') {
    message.reply(reply).catch((err) => console.error('reply failed', err));
  }
});

client.on(Events.Error, (err) => {
  console.error('discord client error', err);
});

// 更新時は「旧 Pod が止まってから新 Pod が起動」します (Recreate)。
// SIGTERM で切断しておくと、二重接続の警告が出ません。
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down');
  client.destroy();
  process.exit(0);
});

client.login(token).catch((err) => {
  console.error('login failed', err?.message ?? err);
  process.exit(1);
});
