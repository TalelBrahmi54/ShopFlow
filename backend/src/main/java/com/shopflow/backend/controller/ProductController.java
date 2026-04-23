package com.shopflow.backend.controller;

import com.shopflow.backend.dto.product.ProductRequest;
import com.shopflow.backend.dto.product.ProductResponse;
import com.shopflow.backend.entity.Product;
import com.shopflow.backend.repository.ReviewRepository;
import com.shopflow.backend.security.SecurityUtils;
import com.shopflow.backend.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    private final ReviewRepository reviewRepository;
    private final SecurityUtils securityUtils;

    @GetMapping
    public ResponseEntity<Page<ProductResponse>> findAll(
            @RequestParam(required = false) Long categoryId,
            @PageableDefault(size = 12) Pageable pageable) {
        return ResponseEntity.ok(
                productService.findAll(categoryId, pageable).map(this::toResponse));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductResponse> findById(@PathVariable Long id) {
        return ResponseEntity.ok(toResponse(productService.findById(id)));
    }

    @GetMapping("/search")
    public ResponseEntity<Page<ProductResponse>> search(
            @RequestParam String q,
            @PageableDefault(size = 12) Pageable pageable) {
        return ResponseEntity.ok(
                productService.search(q, pageable).map(this::toResponse));
    }

    @GetMapping("/promos")
    public ResponseEntity<Page<ProductResponse>> promos(
            @PageableDefault(size = 12) Pageable pageable) {
        return ResponseEntity.ok(
                productService.findPromos(pageable).map(this::toResponse));
    }

    @GetMapping("/top-selling")
    public ResponseEntity<List<ProductResponse>> topSelling(
            @PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(productService.findTopSelling(pageable)
                .stream().map(this::toResponse).collect(Collectors.toList()));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SELLER', 'ADMIN')")
    public ResponseEntity<ProductResponse> create(
            @Valid @RequestBody ProductRequest request) {
        Long sellerId = securityUtils.getCurrentUserId();
        Product product = productService.create(request, sellerId);
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(product));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SELLER', 'ADMIN')")
    public ResponseEntity<ProductResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody ProductRequest request) {
        return ResponseEntity.ok(toResponse(productService.update(id, request)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SELLER', 'ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        productService.softDelete(id);
        return ResponseEntity.noContent().build();
    }

    private ProductResponse toResponse(Product p) {
        return ProductResponse.builder()
                .id(p.getId())
                .nom(p.getNom())
                .description(p.getDescription())
                .prix(p.getPrix())
                .prixPromo(p.getPrixPromo())
                .pourcentageRemise(p.getPourcentageRemise())
                .stock(p.getStock())
                .actif(p.isActif())
                .sellerId(p.getSeller().getId())
                .sellerNom(p.getSeller().getPrenom() + " " + p.getSeller().getNom())
                .categories(p.getCategories().stream()
                        .map(c -> c.getNom()).collect(Collectors.toList()))
                .images(p.getImages())
                .noteMoyenne(reviewRepository.findAverageNoteByProductId(p.getId()))
                .dateCreation(p.getDateCreation())
                .variantes(p.getVariantes().stream().map(v ->
                                ProductResponse.VariantResponse.builder()
                                        .id(v.getId())
                                        .attribut(v.getAttribut())
                                        .valeur(v.getValeur())
                                        .stockSupplementaire(v.getStockSupplementaire())
                                        .prixDelta(v.getPrixDelta())
                                        .build())
                        .collect(Collectors.toList()))
                .build();
    }
}