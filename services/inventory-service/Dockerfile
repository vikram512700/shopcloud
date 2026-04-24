FROM golang:1.22-alpine AS builder

WORKDIR /src

COPY go.mod ./
COPY cmd ./cmd
COPY internal ./internal

RUN go build -o /out/inventory-service ./cmd/server

FROM alpine:3.20

WORKDIR /app

COPY --from=builder /out/inventory-service /app/inventory-service

ENV PORT=8006

EXPOSE 8006

CMD ["./inventory-service"]
