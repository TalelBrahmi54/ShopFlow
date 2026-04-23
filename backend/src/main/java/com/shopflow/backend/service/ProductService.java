package com.shopflow.backend.service;

import com.shopflow.backend.dto.product.ProductRequest;
import com.shopflow.backend.entity.*;
import com.shopflow.backend.exception.ResourceNotFoundException;
import com.shopflow.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public Page<Product> findAll(Long categoryId, Pageable pageable) {
        if (categoryId != null) {
            return productRepository.findByCategoriesIdAndActifTrue(categoryId, pageable);
        }
        return productRepository.findByActifTrue(pageable);
    }

    public Product findById(Long id) {
        return productRepository.findById(id)
                .filter(Product::isActif)
                .orElseThrow(() -> new ResourceNotFoundException("Produit introuvable : " + id));
    }

    public Page<Product> search(String q, Pageable pageable) {
        return productRepository.searchByKeyword(q, pageable);
    }

    public Page<Product> findPromos(Pageable pageable) {
        return productRepository.findPromoProducts(pageable);
    }

    public List<Product> findTopSelling(Pageable pageable) {
        return productRepository.findTopSelling(pageable);
    }

    @Transactional
    public Product create(ProductRequest request, Long sellerId) {
        User seller = userRepository.findById(sellerId)
                .orElseThrow(() -> new ResourceNotFoundException("Vendeur introuvable"));

        List<Category> categories = categoryRepository.findAllById(
                request.getCategoryIds() != null ? request.getCategoryIds() : List.of());

        Product product = Product.builder()
                .seller(seller)
                .nom(request.getNom())
                .description(request.getDescription())
                .prix(request.getPrix())
                .prixPromo(request.getPrixPromo())
                .stock(request.getStock())
                .categories(categories)
                .images(request.getImages() != null ? request.getImages() : List.of())
                .actif(true)
                .build();

        // Ajouter les variantes
        if (request.getVariantes() != null) {
            request.getVariantes().forEach(v -> {
                ProductVariant variant = ProductVariant.builder()
                        .product(product)
                        .attribut(v.getAttribut())
                        .valeur(v.getValeur())
                        .stockSupplementaire(v.getStockSupplementaire())
                        .prixDelta(v.getPrixDelta())
                        .build();
                product.getVariantes().add(variant);
            });
        }

        return productRepository.save(product);
    }

    @Transactional
    public Product update(Long id, ProductRequest request) {
        Product product = findById(id);

        product.setNom(request.getNom());
        product.setDescription(request.getDescription());
        product.setPrix(request.getPrix());
        product.setPrixPromo(request.getPrixPromo());
        product.setStock(request.getStock());

        if (request.getCategoryIds() != null) {
            List<Category> categories = categoryRepository
                    .findAllById(request.getCategoryIds());
            product.setCategories(categories);
        }

        if (request.getImages() != null) {
            product.setImages(request.getImages());
        }

        return productRepository.save(product);
    }

    @Transactional
    public void softDelete(Long id) {
        Product product = findById(id);
        product.setActif(false);
        productRepository.save(product);
    }
}