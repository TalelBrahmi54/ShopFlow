package com.shopflow.backend.repository;

import com.shopflow.backend.entity.Order;
import com.shopflow.backend.entity.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    Page<Order> findByCustomerId(Long customerId, Pageable pageable);
    List<Order> findByCustomerIdAndStatut(Long customerId, OrderStatus statut);
    Optional<Order> findByNumeroCommande(String numeroCommande);
    boolean existsByNumeroCommande(String numeroCommande);

    // Pour le dashboard vendeur
    @org.springframework.data.jpa.repository.Query(
            "SELECT o FROM Order o JOIN o.items i WHERE i.product.seller.id = :sellerId")
    Page<Order> findBySellerProduct(
            @org.springframework.data.repository.query.Param("sellerId") Long sellerId,
            Pageable pageable);

    @org.springframework.data.jpa.repository.Query("SELECT SUM(o.totalTTC) FROM Order o WHERE o.statut NOT IN ('CANCELLED', 'REFUNDED')")
    Double sumTotalRevenue();

    @org.springframework.data.jpa.repository.Query("SELECT COUNT(DISTINCT o.id) FROM Order o JOIN o.items i WHERE i.product.seller.id = :sellerId AND o.statut = :statut")
    Long countBySellerAndStatut(
            @org.springframework.data.repository.query.Param("sellerId") Long sellerId, 
            @org.springframework.data.repository.query.Param("statut") OrderStatus statut);

    @org.springframework.data.jpa.repository.Query("SELECT COUNT(DISTINCT o.id) FROM Order o JOIN o.items i WHERE i.product.seller.id = :sellerId")
    Long countBySeller(@org.springframework.data.repository.query.Param("sellerId") Long sellerId);
}