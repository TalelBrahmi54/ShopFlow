package com.shopflow.backend.dto.order;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class OrderResponse {
    private Long id;
    private String numeroCommande;
    private String statut;
    private String adresseLivraison;
    private Double sousTotal;
    private Double fraisLivraison;
    private Double totalTTC;
    private String couponCode;
    private LocalDateTime dateCommande;
    private boolean isNew;
    private List<OrderItemResponse> items;

    @Data
    @Builder
    public static class OrderItemResponse {
        private Long id;
        private Long productId;
        private String productNom;
        private String productImage;
        private Long variantId;
        private String variantInfo;
        private Integer quantite;
        private Double prixUnitaire;
        private Double sousTotal;
    }
}