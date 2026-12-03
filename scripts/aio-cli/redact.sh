#!/usr/bin/env bash
# Filter: masks bearer tokens, JWTs and secret-looking key/value pairs in CLI output. Usage: aio ... 2>&1 | redact.sh
sed -E \
 -e 's/(Bearer|Basic) +[A-Za-z0-9._~+\/=-]+/\1 [REDACTED]/Ig' \
 -e 's/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]*/[REDACTED]/g' \
 -e 's/((client[_-]?secret|api[_-]?key|access[_-]?token|password|secret|token|private[_-]?key)["'"'"']? *[:=] *)["'"'"']?[^ ,"'"'"'}]+/\1[REDACTED]/Ig'
