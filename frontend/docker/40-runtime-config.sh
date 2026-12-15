#!/bin/sh

set -e

echo "Generating runtime configuration..."

envsubst '${API_URL}' \
  < /usr/share/nginx/html/config.template.js \
  > /usr/share/nginx/html/config.js

echo "Runtime configuration generated:"
cat /usr/share/nginx/html/config.js