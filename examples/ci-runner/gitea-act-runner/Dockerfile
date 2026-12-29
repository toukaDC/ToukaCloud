# Gitea act_runner を uid 1000 で動かすイメージ (テスト用途限定)。
#
# act_runner は Go の静的バイナリなので Alpine にそのまま載ります。
FROM alpine:3.25

ARG ACT_RUNNER_VERSION=0.2.11

RUN apk add --no-cache ca-certificates git bash curl \
    && curl -fsSL -o /usr/local/bin/act_runner \
       "https://dl.gitea.com/act_runner/${ACT_RUNNER_VERSION}/act_runner-${ACT_RUNNER_VERSION}-linux-amd64" \
    && chmod 0755 /usr/local/bin/act_runner

RUN adduser -D -u 1000 -h /home/runner runner
USER runner
WORKDIR /home/runner
ENV HOME=/home/runner

COPY --chown=runner:runner entrypoint.sh /home/runner/entrypoint.sh

EXPOSE 3000
ENTRYPOINT ["/bin/bash", "/home/runner/entrypoint.sh"]
