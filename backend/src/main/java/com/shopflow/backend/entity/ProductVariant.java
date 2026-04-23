package com.shopflow.backend.entity;

import jakarta.persistence.*;
import lombok.*;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "product_variants")

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class ProductVariant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 🔴 casser la boucle avec Product
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    @JsonIgnore
    private Product product;

    @Column(nullable = false)
    private String attribut;

    @Column(nullable = false)
    private String valeur;

    @Builder.Default
    private Integer stockSupplementaire = 0;

    @Builder.Default
    private Double prixDelta = 0.0;
}