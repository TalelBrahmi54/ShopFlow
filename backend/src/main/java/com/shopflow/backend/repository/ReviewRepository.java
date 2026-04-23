package com.shopflow.backend.repository;

import com.shopflow.backend.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByProductIdAndApprouveTrue(Long productId);

    // Vérifier si un client a déjà posté un avis sur un produit
    Optional<Review> findByCustomerIdAndProductId(Long customerId, Long productId);

    // Note moyenne d'un produit
    @Query("SELECT AVG(r.note) FROM Review r WHERE r.product.id = :productId AND r.approuve = true")
    Double findAverageNoteByProductId(@Param("productId") Long productId);

    // Vérifier si le client a acheté le produit
    @Query("SELECT COUNT(oi) > 0 FROM OrderItem oi WHERE oi.order.customer.id = :customerId " +
            "AND oi.product.id = :productId")
    boolean hasCustomerBoughtProduct(@Param("customerId") Long customerId,
                                     @Param("productId") Long productId);
}