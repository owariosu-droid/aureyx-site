FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends python3 python3-pip ffmpeg ca-certificates && rm -rf /var/lib/apt/lists/*
RUN pip3 install --no-cache-dir --break-system-packages 'yt-dlp[default]==2026.11.23'
WORKDIR /app
COPY server.py /app/server.py
USER node
ENV PORT=8080
EXPOSE 8080
CMD ["python3", "server.py"]
