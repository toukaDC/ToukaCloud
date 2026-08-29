#!/bin/bash
# GitHub Actions self-hosted runner の起動スクリプト (テスト用途限定)。
set -eu

: "${GH_URL:?GH_URL が要ります (例: https://github.com/<org>/<repo>)}"
: "${GH_RUNNER_TOKEN:?GH_RUNNER_TOKEN が要ります (Settings → Actions → Runners で発行)}"

WORK_DIR="${WORK_DIR:-/home/runner/work}"
mkdir -p "$WORK_DIR"

# **登録トークンは有効期限が 1 時間**で、使い回せません。再起動のたびに
# 新しいトークンが要るので、**環境変数を更新してから再デプロイ**してください。
# (期限切れのまま再起動すると、ここで失敗します)
if [ ! -f /home/runner/.runner ]; then
  echo "[entrypoint] 未登録なので登録します"
  ./config.sh \
    --unattended \
    --replace \
    --url "$GH_URL" \
    --token "$GH_RUNNER_TOKEN" \
    --name "${RUNNER_NAME:-toukacloud-test}" \
    --labels "${RUNNER_LABELS:-toukacloud}" \
    --work "$WORK_DIR"
else
  echo "[entrypoint] 既存の登録を使います"
fi

exec ./run.sh
