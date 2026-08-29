# GitLab Runner を uid 1000 で動かすイメージ (テスト用途限定)。
#
# 公式イメージ (`gitlab/gitlab-runner`) は root 前提なので、そのままでは
# ToukaCloud で起動しません。静的バイナリを Alpine に載せ直します。
FROM alpine:3.24

ARG RUNNER_VERSION=v17.5.3

RUN apk add --no-cache ca-certificates git bash curl tar \
    && curl -fsSL -o /usr/local/bin/gitlab-runner \
       "https://gitlab-runner-downloads.s3.amazonaws.com/${RUNNER_VERSION}/binaries/gitlab-runner-linux-amd64" \
    && chmod 0755 /usr/local/bin/gitlab-runner

# uid 1000 で動かす。**プラットフォームが runAsUser: 1000 を強制する**ので、
# ここを合わせておかないと HOME に書けません。
RUN adduser -D -u 1000 -h /home/runner runner
USER runner
WORKDIR /home/runner

# 設定と作業ディレクトリは PVC に置きます。ここをマウントしないと、
# **再起動のたびに登録が消えます**。
ENV HOME=/home/runner

COPY --chown=runner:runner entrypoint.sh /home/runner/entrypoint.sh

EXPOSE 3000
ENTRYPOINT ["/bin/bash", "/home/runner/entrypoint.sh"]
