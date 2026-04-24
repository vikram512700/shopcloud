# Event Catalog

## Event names

- `user.created`
- `cart.updated`
- `order.created`
- `payment.authorized`
- `payment.failed`
- `inventory.reserved`
- `inventory.released`
- `notification.requested`

## Event envelope

```json
{
  "eventId": "evt-123",
  "eventName": "order.created",
  "occurredAt": "2026-04-24T12:00:00Z",
  "source": "order-service",
  "tenant": "shopcloud",
  "payload": {}
}
```

## Routing defaults

- Commerce events are published to RabbitMQ.
- Consumers must be idempotent.
- Failed handlers should route to a dead-letter queue for replay.
