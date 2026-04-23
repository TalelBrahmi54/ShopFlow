package com.shopflow.backend.controller;

import com.shopflow.backend.dto.review.ReviewRequest;
import com.shopflow.backend.dto.review.ReviewResponse;
import com.shopflow.backend.entity.Review;
import com.shopflow.backend.security.SecurityUtils;
import com.shopflow.backend.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;
    private final SecurityUtils securityUtils;

    @GetMapping("/product/{productId}")
    public ResponseEntity<List<ReviewResponse>> findByProduct(
            @PathVariable Long productId) {
        return ResponseEntity.ok(reviewService.findByProduct(productId)
                .stream().map(this::toResponse).collect(Collectors.toList()));
    }

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ReviewResponse> create(
            @Valid @RequestBody ReviewRequest request) {
        Long customerId = securityUtils.getCurrentUserId();
        Review review = reviewService.create(request, customerId);
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(review));
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> approve(@PathVariable Long id) {
        reviewService.approve(id);
        return ResponseEntity.noContent().build();
    }

    private ReviewResponse toResponse(Review r) {
        return ReviewResponse.builder()
                .id(r.getId())
                .customerNom(r.getCustomer().getPrenom() + " " + r.getCustomer().getNom())
                .productId(r.getProduct().getId())
                .note(r.getNote())
                .commentaire(r.getCommentaire())
                .approuve(r.isApprouve())
                .dateCreation(r.getDateCreation())
                .build();
    }
}