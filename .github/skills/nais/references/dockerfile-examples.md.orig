# Dockerfile examples for Nav

Examples for `instructions/docker.instructions.md`. The rules live in that file; this page only shows them applied.

## Base image choices

```dockerfile
# ✅ Chainguard from Nav's registry
FROM europe-north1-docker.pkg.dev/cgr-nav/pull-through/nav.no/jre:openjdk-21@sha256:e2cc87fdb58a27af43452d523ccbe6c43b40a2bf6877a3d99d68208324599d6a
FROM europe-north1-docker.pkg.dev/cgr-nav/pull-through/nav.no/node:26-slim@sha256:cfb574364f4908dfe2a90b30b5438bd039366787d6a756967e03980875321afc

# ✅ Free Chainguard for Go and nginx
FROM cgr.dev/chainguard/go:latest@sha256:f8fda60027ffbcb6beae29a71e6abc21baa4fa5c62997dc33c8f2e3d1b310890
FROM cgr.dev/chainguard/static:latest@sha256:9616212efb30553fb3426d2ce6dc82ff0c0199b209052683a76401331b654b80
FROM cgr.dev/chainguard/nginx:latest@sha256:d3a7b97eb956c84b4818456e886afa019629f66b0dee9265ce5fd78c8fbec714

# ⚠️ Google distroless works, but Chainguard is preferred at Nav
FROM gcr.io/distroless/java21-debian12:nonroot@sha256:7e37784d94dccbf5ccb195c73b295f5ad00cd266512dfbac12eb9c3c28f8077d
FROM gcr.io/distroless/static-debian12:nonroot@sha256:afa5c872c891853ca7fcf1f12c3edb23f7eeef36189728842dd51042ff57f7ab

# ❌ Avoid full OS images
FROM ubuntu:26.04@sha256:a8417def3fc37c2d8cf513fe69ef871d415a45a27847779fae461c5047710edd
FROM openjdk:21
```

## Multi-stage builds per stack


### JVM applications (build outside Dockerfile)

```dockerfile
FROM europe-north1-docker.pkg.dev/cgr-nav/pull-through/nav.no/jre:openjdk-21@sha256:e2cc87fdb58a27af43452d523ccbe6c43b40a2bf6877a3d99d68208324599d6a
ENV TZ="Europe/Oslo"
COPY target/app.jar app.jar
CMD ["-jar","app.jar"]
```

### JVM with build in Dockerfile (Kotlin/Java)

```dockerfile
FROM gradle:9-jdk21@sha256:19299915aea1616dbc8d366516f60ca5f7c0d6f150b36146c9ba00bb801e2ed2 AS build
WORKDIR /app
COPY build.gradle.kts settings.gradle.kts ./
COPY gradle ./gradle
RUN gradle dependencies --no-daemon
COPY src ./src
RUN gradle shadowJar --no-daemon

FROM europe-north1-docker.pkg.dev/cgr-nav/pull-through/nav.no/jre:openjdk-21@sha256:e2cc87fdb58a27af43452d523ccbe6c43b40a2bf6877a3d99d68208324599d6a
WORKDIR /app
COPY --from=build /app/build/libs/*-all.jar app.jar
CMD ["-jar", "app.jar"]
```

### Spring Boot

```dockerfile
FROM gradle:9-jdk21@sha256:19299915aea1616dbc8d366516f60ca5f7c0d6f150b36146c9ba00bb801e2ed2 AS build
WORKDIR /app
COPY . .
RUN gradle bootJar --no-daemon

FROM europe-north1-docker.pkg.dev/cgr-nav/pull-through/nav.no/jre:openjdk-21@sha256:e2cc87fdb58a27af43452d523ccbe6c43b40a2bf6877a3d99d68208324599d6a
WORKDIR /app
COPY --from=build /app/build/libs/*.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]
```

### Go

```dockerfile
FROM cgr.dev/chainguard/go:latest@sha256:f8fda60027ffbcb6beae29a71e6abc21baa4fa5c62997dc33c8f2e3d1b310890 AS builder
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
FROM europe-north1-docker.pkg.dev/cgr-nav/pull-through/nav.no/node:26-slim@sha256:cfb574364f4908dfe2a90b30b5438bd039366787d6a756967e03980875321afc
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
FROM europe-north1-docker.pkg.dev/cgr-nav/pull-through/nav.no/node:26-dev@sha256:157b6a9a622f43a728cdafa4196f6a9b097e53a6cb1f4a7a7bc93bbb48aca157 AS builder
WORKDIR /app
COPY . /app
RUN npm ci
RUN npm run build

FROM europe-north1-docker.pkg.dev/cgr-nav/pull-through/nav.no/node:26-slim@sha256:cfb574364f4908dfe2a90b30b5438bd039366787d6a756967e03980875321afc
WORKDIR /app
COPY --from=builder /app /app
CMD ["build/server.js"]
```

### Python with build in Dockerfile

```dockerfile
FROM europe-north1-docker.pkg.dev/cgr-nav/pull-through/nav.no/python:3.15-dev@sha256:8702bdff6a090f4a2377fa165791b669d072b800c052e3c7156e1ebe7beaa99f AS builder
WORKDIR /app
RUN python3 -m venv venv
ENV PATH=/app/venv/bin:$PATH
COPY requirements.txt requirements.txt
RUN pip install -r requirements.txt

FROM europe-north1-docker.pkg.dev/cgr-nav/pull-through/nav.no/python:3.15@sha256:d60f1d23a56364c52e7dfd0a7b9f179c50e96894d7cb89bfd0cf82e76ea59f60 AS runner
WORKDIR /app
COPY src/ .
COPY --from=builder /app/venv /app/venv
ENV PATH="/app/venv/bin:$PATH"
ENTRYPOINT ["python", "main.py"]
```

### Nginx

```dockerfile
FROM cgr.dev/chainguard/node:latest-dev@sha256:44307faa00bb0890a17b55d353330959168808adeec22794117ad61c4e931614 AS build
USER root
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM cgr.dev/chainguard/nginx@sha256:d3a7b97eb956c84b4818456e886afa019629f66b0dee9265ce5fd78c8fbec714 AS production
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
