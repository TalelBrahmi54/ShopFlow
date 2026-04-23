package com.shopflow.backend.controller;

import com.shopflow.backend.dto.cart.CartItemRequest;
import com.shopflow.backend.dto.cart.CartResponse;
import com.shopflow.backend.dto.cart.CouponApplyRequest;
import com.shopflow.backend.entity.Cart;
import com.shopflow.backend.security.SecurityUtils;
import com.shopflow.backend.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;
    private final SecurityUtils securityUtils;

    @GetMapping
    public ResponseEntity<CartResponse> getCart() {
        Long customerId = securityUtils.getCurrentUserId();
        Cart cart = cartService.getOrCreateCart(customerId);
        return ResponseEntity.ok(toResponse(cart));
    }

    @PostMapping("/items")
    public ResponseEntity<CartResponse> addItem(
            @Valid @RequestBody CartItemRequest request) {
        Long customerId = securityUtils.getCurrentUserId();
        Cart cart = cartService.addItem(customerId, request);
        return ResponseEntity.ok(toResponse(cart));
    }

    @PutMapping("/items/{itemId}")
    public ResponseEntity<CartResponse> updateItem(
            @PathVariable Long itemId,
            @RequestParam Integer quantite) {
        Long customerId = securityUtils.getCurrentUserId();
        Cart cart = cartService.updateItem(customerId, itemId, quantite);
        return ResponseEntity.ok(toResponse(cart));
    }

    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<CartResponse> removeItem(@PathVariable Long itemId) {
        Long customerId = securityUtils.getCurrentUserId();
        Cart cart = cartService.removeItem(customerId, itemId);
        return ResponseEntity.ok(toResponse(cart));
    }

    @PostMapping("/coupon")
    public ResponseEntity<CartResponse> applyCoupon(
            @Valid @RequestBody CouponApplyRequest request) {
        Long customerId = securityUtils.getCurrentUserId();
        Cart cart = cartService.applyCoupon(customerId, request.getCode());
        return ResponseEntity.ok(toResponse(cart));
    }

    @DeleteMapping("/coupon")
    public ResponseEntity<CartResponse> removeCoupon() {
        Long customerId = securityUtils.getCurrentUserId();
        Cart cart = cartService.removeCoupon(customerId);
        return ResponseEntity.ok(toResponse(cart));
    }

    private CartResponse toResponse(Cart cart) {
        double sousTotal = cartService.calculerSousTotal(cart);
        double remise = cart.getCoupon() != null
                ? cartService.calculerFraisLivraison(sousTotal) : 0.0;
        double frais = cartService.calculerFraisLivraison(sousTotal);

        return CartResponse.builder()
                .id(cart.getId())
                .couponCode(cart.getCoupon() != null ? cart.getCoupon().getCode() : null)
                .sousTotal(sousTotal)
                .remise(remise)
                .fraisLivraison(frais)
                .totalTTC(sousTotal - remise + frais)
                .items(cart.getItems().stream().map(item -> {
                    double prix = item.getProduct().getPrixPromo() != null
                            ? item.getProduct().getPrixPromo()
                            : item.getProduct().getPrix();
                    if (item.getVariant() != null) prix += item.getVariant().getPrixDelta();
                    return CartResponse.CartItemResponse.builder()
                            .id(item.getId())
                            .productId(item.getProduct().getId())
                            .productNom(item.getProduct().getNom())
                            .productImage(item.getProduct().getImages().isEmpty()
                                    ? null : item.getProduct().getImages().get(0))
                            .prixUnitaire(prix)
                            .variantId(item.getVariant() != null
                                    ? item.getVariant().getId() : null)
                            .variantInfo(item.getVariant() != null
                                    ? item.getVariant().getAttribut() + ": "
                                    + item.getVariant().getValeur() : null)
                            .quantite(item.getQuantite())
                            .stockDisponible(item.getProduct().getStock())
                            .sousTotal(prix * item.getQuantite())
                            .build();
                }).collect(Collectors.toList()))
                .build();
    }
}