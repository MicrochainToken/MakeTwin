# syntax=docker/dockerfile:1
# Blender's pinned Linux archive is amd64; Compose selects that platform explicitly.
FROM --platform=linux/amd64 node:22-bookworm-slim AS node
FROM --platform=linux/amd64 debian:bookworm-slim

ARG BLENDER_VERSION=4.2.23
ARG BLENDER_SHA256=bea0eb3146be13eae6225409a117b215184f41b7f79e799f97cb3abb8f6dc404
RUN apt-get update && apt-get install -y --no-install-recommends \
    bash ca-certificates curl xz-utils python3 python3-venv poppler-utils \
    libxi6 libxrender1 libxkbcommon0 libsm6 libgl1 libegl1 libgomp1 \
    && rm -rf /var/lib/apt/lists/*
RUN set -eu; \
    archive="blender-${BLENDER_VERSION}-linux-x64.tar.xz"; \
    verified=0; \
    for origin in https://download.blender.org/release https://ftp.halifax.rwth-aachen.de/blender/release; do \
      if curl --fail --location --retry 2 --connect-timeout 20 --max-time 300 \
        --user-agent 'Mozilla/5.0' -o /tmp/blender.tar.xz "${origin}/Blender4.2/${archive}" \
        && printf '%s  /tmp/blender.tar.xz\n' "$BLENDER_SHA256" | sha256sum --check -; then \
        verified=1; break; \
      fi; \
    done; \
    test "$verified" = 1; \
    mkdir /opt/blender; \
    tar -xJf /tmp/blender.tar.xz -C /opt/blender --strip-components=1; \
    rm /tmp/blender.tar.xz
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/LICENSE /usr/share/doc/nodejs/LICENSE
COPY requirements.txt /opt/maketwin/requirements.txt
RUN python3 -m venv /opt/venv \
    && /opt/venv/bin/pip install --no-cache-dir -r /opt/maketwin/requirements.txt
COPY . /opt/maketwin/
ENV PATH="/opt/venv/bin:/opt/blender:${PATH}" \
    HOME=/tmp/maketwin-home \
    PYTHONDONTWRITEBYTECODE=1 \
    MAKETWIN_SKILL_DIR=/opt/maketwin
RUN mkdir -p /work/inputs /work/output /tmp/maketwin-home \
    && chmod 1777 /tmp/maketwin-home \
    && chmod 755 /opt/maketwin/scripts/*.sh
WORKDIR /work/output
USER 1000:1000
CMD ["python3", "/opt/maketwin/scripts/doctor.py", "--agent"]
