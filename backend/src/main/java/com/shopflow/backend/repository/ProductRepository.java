package com.shopflow.backend.repository;

import com.shopflow.backend.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long>,
        JpaSpecificationExecutor<Product> {

    // Produits actifs paginés
    Page<Product> findByActifTrue(Pageable pageable);

    // Produits d'un vendeur
    Page<Product> findBySellerIdAndActifTrue(Long sellerId, Pageable pageable);

    // Produits par catégorie
    Page<Product> findByCategoriesIdAndActifTrue(Long categoryId, Pageable pageable);

    // Recherche full-text
    @Query("SELECT p FROM Product p WHERE p.actif = true AND " +
            "(LOWER(p.nom) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
            "LOWER(p.description) LIKE LOWER(CONCAT('%', :q, '%')))")
    Page<Product> searchByKeyword(@Param("q") String q, Pageable pageable);

    // Produits en promotion
    @Query("SELECT p FROM Product p WHERE p.actif = true AND p.prixPromo IS NOT NULL")
    Page<Product> findPromoProducts(Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.actif = true " +
            "ORDER BY SIZE(p.reviews) DESC")
    List<Product> findTopSelling(Pageable pageable);

    Long countBySellerId(Long sellerId);

    List<Product> findBySellerIdAndStockLessThan(Long sellerId, int threshold);
}