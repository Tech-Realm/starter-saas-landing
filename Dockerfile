# Serves the static site on $PORT (default 8080). No build step.
FROM python:3.12-slim
WORKDIR /site
COPY . .
ENV PORT=8080
EXPOSE 8080
CMD ["sh", "-c", "exec python3 -m http.server ${PORT} --bind 0.0.0.0"]
