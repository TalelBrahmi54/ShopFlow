package com.shopflow.backend.controller;

import com.shopflow.backend.dto.order.OrderRequest;
import com.shopflow.backend.dto.order.OrderResponse;
import com.shopflow.backend.dto.order.OrderStatusRequest;
import com.shopflow.backend.entity.Order;
import com.shopflow.backend.security.SecurityUtils;
import com.shopflow.backend.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final SecurityUtils securityUtils;

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<OrderResponse> create(
            @Valid @RequestBody OrderRequest request) {
        Long customerId = securityUtils.getCurrentUserId();
        Order order = orderService.createFromCart(customerId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(order));
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderResponse> findById(@PathVariable Long id) {
        return ResponseEntity.ok(toResponse(orderService.findById(id)));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<Page<OrderResponse>> myOrders(
            @PageableDefault(size = 10) Pageable pageable) {
        Long customerId = securityUtils.getCurrentUserId();
        return ResponseEntity.ok(
                orderService.findByCustomer(customerId, pageable).map(this::toResponse));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<OrderResponse>> findAll(
            @PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(orderService.findAll(pageable).map(this::toResponse));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'SELLER')")
    public ResponseEntity<OrderResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody OrderStatusRequest request) {
        Order order = orderService.updateStatut(id, request.getStatut());
        return ResponseEntity.ok(toResponse(order));
    }

    @PutMapping("/{id}/cancel")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<OrderResponse> cancel(@PathVariable Long id) {
        Long customerId = securityUtils.getCurrentUserId();
        Order order = orderService.cancel(id, customerId);
        return ResponseEntity.ok(toResponse(order));
    }

    private OrderResponse toResponse(Order o) {
        return OrderResponse.builder()
                .id(o.getId())
                .numeroCommande(o.getNumeroCommande())
                .statut(o.getStatut().name())
                .adresseLivraison(o.getAdresseLivraison())
                .sousTotal(o.getSousTotal())
                .fraisLivraison(o.getFraisLivraison())
                .totalTTC(o.getTotalTTC())
                .couponCode(o.getCoupon() != null ? o.getCoupon().getCode() : null)
                .dateCommande(o.getDateCommande())
                .isNew(o.isNew())
                .items(o.getItems().stream().map(item ->
                                OrderResponse.OrderItemResponse.builder()
                                        .id(item.getId())
                                        .productId(item.getProduct().getId())
                                        .productNom(item.getProduct().getNom())
                                        .productImage(item.getProduct().getImages().isEmpty()
                                                ? null : item.getProduct().getImages().get(0))
                                        .variantId(item.getVariant() != null
                                                ? item.getVariant().getId() : null)
                                        .variantInfo(item.getVariant() != null
                                                ? item.getVariant().getAttribut() + ": "
                                                + item.getVariant().getValeur() : null)
                                        .quantite(item.getQuantite())
                                        .prixUnitaire(item.getPrixUnitaire())
                                        .sousTotal(item.getPrixUnitaire() * item.getQuantite())
                                        .build())
                        .collect(Collectors.toList()))
                .build();
    }
}