FROM ubuntu:24.04

RUN apt-get update \
    && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
        ca-certificates \
        curl \
        python3 \
        python3-minimal \
        unzip \
    && rm -rf /var/lib/apt/lists/*

ENV BUN_INSTALL=/root/.bun
RUN curl -fsSL https://bun.sh/install | bash
ENV PATH="${BUN_INSTALL}/bin:${PATH}"

WORKDIR /opt/jutge-toolkit

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY toolkit ./toolkit
COPY lib ./lib
COPY compilers ./compilers
COPY assets ./assets
RUN bun run build

ENTRYPOINT ["bun", "/opt/jutge-toolkit/dist/index.js"]
CMD ["--help"]

# Optional: extra Python packages for quiz variable scripts, e.g.:
# RUN apt-get update && apt-get install -y python3-pip && pip3 install --break-system-packages yogi