#!/bin/bash
# Gitea act_runner の起動スクリプト (テスト用途限定)。
set -eu

CONFIG_DIR="${CONFIG_DIR:-/home/runner/config}"
mkdir -p "$CONFIG_DIR"
cd "$CONFIG_DIR"

if [ ! -f "$CONFIG_DIR/.runner" ]; then
  : "${GITEA_INSTANCE_URL:?GITEA_INSTANCE_URL が要ります}"
  : "${GITEA_RUNNER_REGISTRATION_TOKEN:?GITEA_RUNNER_REGISTRATION_TOKEN が要ります}"

  echo "[entrypoint] 未登録なので登録します"
  # **ラベルの :host が肝。** `:docker://...` にするとジョブごとにコンテナを
  # 起動しようとして失敗します (特権が無いため)。host はランナー自身の
  # 環境でそのまま実行する方式です。
  act_runner register \
    --no-interactive \
    --instance "$GITEA_INSTANCE_URL" \
    --token "$GITEA_RUNNER_REGISTRATION_TOKEN" \
    --name "${GITEA_RUNNER_NAME:-toukacloud-test}" \
    --labels "${GITEA_RUNNER_LABELS:-toukacloud:host}"
else
  echo "[entrypoint] 既存の登録を使います"
fi

exec act_runner daemon
