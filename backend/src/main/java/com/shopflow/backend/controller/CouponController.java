package com.shopflow.backend.controller;

import com.shopflow.backend.dto.coupon.CouponRequest;
import com.shopflow.backend.dto.coupon.CouponResponse;
import com.shopflow.backend.entity.Coupon;
import com.shopflow.backend.service.CouponService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/coupons")
@RequiredArgsConstructor
public class CouponController {

    private final CouponService couponService;

    @GetMapping
    public ResponseEntity<List<CouponResponse>> findAll() {
        return ResponseEntity.ok(couponService.findAll()
                .stream().map(this::toResponse).collect(Collectors.toList()));
    }

    @GetMapping("/validate/{code}")
    public ResponseEntity<CouponResponse> validate(@PathVariable String code) {
        return ResponseEntity.ok(toResponse(couponService.validate(code)));
    }

    @PostMapping
    public ResponseEntity<CouponResponse> create(@Valid @RequestBody CouponRequest request) {
        Coupon coupon = couponService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(coupon));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        couponService.delete(id);
        return ResponseEntity.noContent().build();
    }

    private CouponResponse toResponse(Coupon c) {
        return CouponResponse.builder()
                .id(c.getId())
                .code(c.getCode())
                .type(c.getType().name())
                .valeur(c.getValeur())
                .dateExpiration(c.getDateExpiration())
                .usagesMax(c.getUsagesMax())
                .usagesActuels(c.getUsagesActuels())
                .actif(c.isActif())
                .build();
    }
}