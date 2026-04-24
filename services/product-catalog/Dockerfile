FROM golang:1.22-alpine AS builder

WORKDIR /src

COPY go.mod ./
COPY cmd ./cmd
COPY internal ./internal

RUN go build -o /out/product-catalog ./cmd/server

FROM alpine:3.20

WORKDIR /app

COPY --from=builder /out/product-catalog /app/product-catalog

ENV PORT=8002

EXPOSE 8002

CMD ["./product-catalog"]

