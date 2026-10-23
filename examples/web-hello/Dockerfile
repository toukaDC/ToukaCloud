# web-hello の実行イメージ。
#
# **Alpine を使う。** Debian 系 (`*-slim` 含む) は system package 由来の
# 脆弱性が継続的に出るため、プラットフォームのイメージ検査で弾かれやすい。
#
# 依存が無いので install の段が要らず、1 stage で済む。
FROM node:22.23.4-alpine

WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000

COPY index.js ./

# **非 root で動かす。** プラットフォームは Pod を `runAsNonRoot: true` /
# `runAsUser: 1000` で起動する。node イメージの `node` ユーザーが uid 1000 な
# ので、これを指定しておけば「起動時に root を要求する」イメージにならない。
# root 前提のイメージ (nginx の公式版など) はそのままでは動かない。
USER node

EXPOSE 3000
CMD ["node", "index.js"]
