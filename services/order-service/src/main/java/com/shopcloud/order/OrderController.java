package com.shopcloud.order;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class OrderController {

    private final Map<String, OrderResponse> orders = new ConcurrentHashMap<>();
    private final AtomicLong requestCount = new AtomicLong();

    @GetMapping("/health")
    public Map<String, String> health() {
        requestCount.incrementAndGet();
        return Map.of("status", "ok", "service", "order-service");
    }

    @GetMapping("/ready")
    public Map<String, String> ready() {
        requestCount.incrementAndGet();
        return Map.of("status", "ready", "service", "order-service");
    }

    @GetMapping(value = "/metrics", produces = MediaType.TEXT_PLAIN_VALUE)
    public String metrics() {
        requestCount.incrementAndGet();
        return "# TYPE shopcloud_order_service_requests_total counter\n"
            + "shopcloud_order_service_requests_total " + requestCount.get() + "\n";
    }

    @PostMapping("/api/v1/orders")
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse createOrder(@RequestBody OrderRequest request) {
        requestCount.incrementAndGet();
        String orderId = "order-" + (orders.size() + 1);
        OrderResponse response = new OrderResponse(
            orderId,
            request.userId(),
            request.cartId(),
            request.items(),
            request.totalAmount(),
            request.currency(),
            "created",
            "order.created"
        );
        orders.put(orderId, response);
        return response;
    }

    @GetMapping("/api/v1/orders/{orderId}")
    public OrderResponse getOrder(@PathVariable String orderId) {
        requestCount.incrementAndGet();
        OrderResponse response = orders.get(orderId);
        if (response == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found");
        }
        return response;
    }
}

record OrderRequest(
    String userId,
    String cartId,
    List<OrderItem> items,
    double totalAmount,
    String currency
) {
}

record OrderItem(
    String sku,
    int quantity,
    double price
) {
}

record OrderResponse(
    String orderId,
    String userId,
    String cartId,
    List<OrderItem> items,
    double totalAmount,
    String currency,
    String status,
    String eventName
) {
}

