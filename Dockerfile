# Image for `jtk quiz run` (Alpine + Bun + Python 3 + toolkit built from this repo).
#
# Build (from repository root; Docker Desktop or Engine must be running):
#
#   docker build --platform linux/amd64 -t jutge-toolkit .
#
# Verify:
#
#   docker run --rm jutge-toolkit --version
#
# Run a quiz (mount the quiz language directory, e.g. .../my-quiz.pbm/en):
#
#   docker run --rm \
#     -v "/path/to/your/quiz/en:/quiz:ro" \
#     jutge-toolkit quiz run -d /quiz -f json > output.json
#
# ENTRYPOINT is the CLI; append subcommands as with `jtk` (no need for `jtk` or `sh -c`).

FROM alpine:3.20

RUN apk add --no-cache \
        bash \
        ca-certificates \
        curl \
        python3 \
        unzip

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
# RUN apk add --no-cache py3-pip && pip3 install yogi