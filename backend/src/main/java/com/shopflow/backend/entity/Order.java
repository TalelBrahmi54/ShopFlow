package com.shopflow.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    @JsonIgnore  // ← Évite la boucle : Order → User → (autres relations)
    private User customer;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private OrderStatus statut = OrderStatus.PENDING;

    // Format : ORD-2024-XXXXX
    @Column(unique = true, nullable = false)
    private String numeroCommande;

    // Adresse de livraison (snapshot au moment de la commande)
    private String adresseLivraison;

    private Double sousTotal;
    private Double fraisLivraison;
    private Double totalTTC;

    // Coupon utilisé
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "coupon_id")
    @JsonIgnore  // ← Évite la boucle si Coupon a une relation inverse vers Order
    private Coupon coupon;

    @Column(updatable = false)
    private LocalDateTime dateCommande;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<OrderItem> items = new ArrayList<>();

    // Flag notification nouveau statut
    @Builder.Default
    private boolean isNew = true;

    @PrePersist
    protected void onCreate() {
        dateCommande = LocalDateTime.now();
    }
}