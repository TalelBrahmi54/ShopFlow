package com.shopflow.backend.repository;

import com.shopflow.backend.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    List<OrderItem> findByOrderId(Long orderId);

    @org.springframework.data.jpa.repository.Query("SELECT SUM(i.prixUnitaire * i.quantite) FROM OrderItem i JOIN i.order o WHERE i.product.seller.id = :sellerId AND o.statut NOT IN ('CANCELLED', 'REFUNDED')")
    Double sumSellerRevenue(@org.springframework.data.repository.query.Param("sellerId") Long sellerId);

    @org.springframework.data.jpa.repository.Query("SELECT i.product.seller, SUM(i.prixUnitaire * i.quantite) FROM OrderItem i JOIN i.order o WHERE o.statut NOT IN ('CANCELLED', 'REFUNDED') GROUP BY i.product.seller ORDER BY SUM(i.prixUnitaire * i.quantite) DESC")
    List<Object[]> findTopSellers(org.springframework.data.domain.Pageable pageable);
}