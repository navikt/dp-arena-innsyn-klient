# Dockerfile examples for Nav

Examples for `instructions/docker.instructions.md`. The rules live in that file; this page only shows them applied.

## Base image choices

```dockerfile
# ✅ Chainguard from Nav's registry
FROM europe-north1-docker.pkg.dev/cgr-nav/pull-through/nav.no/jre:openjdk-21@sha256:be36c953ca729a00d0633ef9e6f1cbd90e16c486259a9fd0eac016bd8d1b068d
FROM europe-north1-docker.pkg.dev/cgr-nav/pull-through/nav.no/node:26-slim@sha256:106df9d3c7364d5db83164a9419644d0e3ce2587d3ee05a81921a08aacee6055

# ✅ Free Chainguard for Go and nginx
FROM cgr.dev/chainguard/go:latest@sha256:baae5de489700d3d30c6fb3e681c55f5720cfa44696f02f32b6a70bdecc37b97
FROM cgr.dev/chainguard/static:latest@sha256:9616212efb30553fb3426d2ce6dc82ff0c0199b209052683a76401331b654b80
FROM cgr.dev/chainguard/nginx:latest@sha256:faf8c04a996ab78cbdb2a94afbf5ab8c7c3eeaba04a250bf6cd32ddcc4576af5

# ⚠️ Google distroless works, but Chainguard is preferred at Nav
FROM gcr.io/distroless/java21-debian12:nonroot@sha256:7e37784d94dccbf5ccb195c73b295f5ad00cd266512dfbac12eb9c3c28f8077d
FROM gcr.io/distroless/static-debian12:nonroot@sha256:afa5c872c891853ca7fcf1f12c3edb23f7eeef36189728842dd51042ff57f7ab

# ❌ Avoid full OS images
FROM ubuntu:22.04@sha256:b000e69a50ff940390233025e7a337fb8469b509e2334fa4d018ac30f3e18cdb
FROM openjdk:21
```

## Multi-stage builds per stack


### JVM applications (build outside Dockerfile)

```dockerfile
FROM europe-north1-docker.pkg.dev/cgr-nav/pull-through/nav.no/jre:openjdk-21@sha256:be36c953ca729a00d0633ef9e6f1cbd90e16c486259a9fd0eac016bd8d1b068d
ENV TZ="Europe/Oslo"
COPY target/app.jar app.jar
CMD ["-jar","app.jar"]
```

### JVM with build in Dockerfile (Kotlin/Java)

```dockerfile
FROM gradle:8-jdk21@sha256:0e135e8bed414358490af1b62ebc251d9608e8824798e40118cbc47f0f3dc016 AS build
WORKDIR /app
COPY build.gradle.kts settings.gradle.kts ./
COPY gradle ./gradle
RUN gradle dependencies --no-daemon
COPY src ./src
RUN gradle shadowJar --no-daemon

FROM europe-north1-docker.pkg.dev/cgr-nav/pull-through/nav.no/jre:openjdk-21@sha256:be36c953ca729a00d0633ef9e6f1cbd90e16c486259a9fd0eac016bd8d1b068d
WORKDIR /app
COPY --from=build /app/build/libs/*-all.jar app.jar
CMD ["-jar", "app.jar"]
```

### Spring Boot

```dockerfile
FROM gradle:8-jdk21@sha256:0e135e8bed414358490af1b62ebc251d9608e8824798e40118cbc47f0f3dc016 AS build
WORKDIR /app
COPY . .
RUN gradle bootJar --no-daemon

FROM europe-north1-docker.pkg.dev/cgr-nav/pull-through/nav.no/jre:openjdk-21@sha256:be36c953ca729a00d0633ef9e6f1cbd90e16c486259a9fd0eac016bd8d1b068d
WORKDIR /app
COPY --from=build /app/build/libs/*.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]
```

### Go

```dockerfile
FROM cgr.dev/chainguard/go:latest@sha256:baae5de489700d3d30c6fb3e681c55f5720cfa44696f02f32b6a70bdecc37b97 AS builder
ENV GOOS=linux
ENV CGO_ENABLED=0
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN go build -a -installsuffix cgo -o /bin/app .

FROM cgr.dev/chainguard/static:latest@sha256:9616212efb30553fb3426d2ce6dc82ff0c0199b209052683a76401331b654b80
WORKDIR /app
COPY --from=builder /bin/app /app/app
ENTRYPOINT ["/app/app"]
```

### Node.js

```dockerfile
FROM europe-north1-docker.pkg.dev/cgr-nav/pull-through/nav.no/node:26-slim@sha256:106df9d3c7364d5db83164a9419644d0e3ce2587d3ee05a81921a08aacee6055
ENV NODE_ENV=production
ENV NPM_CONFIG_CACHE=/tmp
WORKDIR /app
COPY dist dist/
COPY server server/
EXPOSE 8080
CMD ["server/dist/index.js"]
```

### Node.js with build in Dockerfile

```dockerfile
FROM europe-north1-docker.pkg.dev/cgr-nav/pull-through/nav.no/node:26-dev@sha256:c0d259ebfb93ba398bcb3f7c5dcacbd06240d53b1c148d5eab0bce4e06c1cb4b AS builder
WORKDIR /app
COPY . /app
RUN npm ci
RUN npm run build

FROM europe-north1-docker.pkg.dev/cgr-nav/pull-through/nav.no/node:26-slim@sha256:106df9d3c7364d5db83164a9419644d0e3ce2587d3ee05a81921a08aacee6055
WORKDIR /app
COPY --from=builder /app /app
CMD ["build/server.js"]
```

### Python with build in Dockerfile

```dockerfile
FROM europe-north1-docker.pkg.dev/cgr-nav/pull-through/nav.no/python:3.15-dev@sha256:49fb087e0e7db8f168e30047da5bb2c30b7fdfc8a3a10001c9575e76f6b923d4 AS builder
WORKDIR /app
RUN python3 -m venv venv
ENV PATH=/app/venv/bin:$PATH
COPY requirements.txt requirements.txt
RUN pip install -r requirements.txt

FROM europe-north1-docker.pkg.dev/cgr-nav/pull-through/nav.no/python:3.15@sha256:872fcde39417388e2a37c26ec46c2b17b47c3ac7015bb22d135a1fb5721eb2af AS runner
WORKDIR /app
COPY src/ .
COPY --from=builder /app/venv /app/venv
ENV PATH="/app/venv/bin:$PATH"
ENTRYPOINT ["python", "main.py"]
```

### Nginx

```dockerfile
FROM cgr.dev/chainguard/node:latest-dev@sha256:65428e284b17f48a339a47c966284b8be0cb905bda9e4fd10e39df62047510e9 AS build
USER root
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM cgr.dev/chainguard/nginx@sha256:faf8c04a996ab78cbdb2a94afbf5ab8c7c3eeaba04a250bf6cd32ddcc4576af5 AS production
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 8080
```

## Non-root and minimal COPY

```dockerfile
# ✅ Chainguard images run as non-root by default; no USER instruction needed

# ✅ For other base images, run as non-root. Pick one of these alternatives:

# Alternative 1, distroless
USER nonroot

# Alternative 2, numeric UID
USER 1001

# Alternative 3, Alpine: create the account as root, then switch
RUN adduser --system --uid 1001 app
USER app

# ✅ Minimal COPY: only the artifact into the final stage
COPY --from=build /app/build/libs/app.jar .

# ❌ Wrong: copies secrets, test files, .git
COPY . .
```

## Layer caching

```dockerfile
# ✅ Copy dependency files first
COPY go.mod go.sum ./
RUN go mod download
COPY . .

# ❌ Wrong: invalidates the cache on any file change
COPY . .
RUN go mod download && go build
```

## CI with `nais/docker-build-push`

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      id-token: write
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: nais/docker-build-push@588f76a6f45aeb1e75d5e8417ec6ef6d79b2b39f # v0
        id: docker-push
        with:
          team: <myteam>
```
