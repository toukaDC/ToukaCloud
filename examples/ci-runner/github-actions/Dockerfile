# GitHub Actions の self-hosted runner を uid 1000 で動かすイメージ
# (テスト用途限定)。
#
# ## ⚠️ 動作は未確認です
#
# **公式の runner は glibc 前提**で、musl (Alpine) 向けのビルドは配布されて
# いません。ここでは `gcompat` で glibc 互換層を入れていますが、runner は
# .NET ランタイムを含むため、**これで動く保証はありません**。
#
# 動かない場合、この経路は現状使えません。**Gitea act_runner のほうが確実**
# です (Go の静的バイナリで、そもそも互換層が要らない)。
#
# なお runner 本体は**root で動かすと起動を拒否する**ので、非 root で動かす
# こと自体は元から想定されています。
FROM alpine:3.25

ARG RUNNER_VERSION=2.328.0

RUN apk add --no-cache ca-certificates git bash curl tar gcompat icu-libs libstdc++ \
    && adduser -D -u 1000 -h /home/runner runner

USER runner
WORKDIR /home/runner
ENV HOME=/home/runner

RUN curl -fsSL -o actions-runner.tar.gz \
      "https://github.com/actions/runner/releases/download/v${RUNNER_VERSION}/actions-runner-linux-x64-${RUNNER_VERSION}.tar.gz" \
    && tar xzf actions-runner.tar.gz \
    && rm actions-runner.tar.gz

COPY --chown=runner:runner entrypoint.sh /home/runner/entrypoint.sh

EXPOSE 3000
ENTRYPOINT ["/bin/bash", "/home/runner/entrypoint.sh"]
