package com.shopflow.backend.dto.cart;

import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class CartResponse {
    private Long id;
    private List<CartItemResponse> items;
    private String couponCode;
    private Double sousTotal;
    private Double remise;
    private Double fraisLivraison;
    private Double totalTTC;

    @Data
    @Builder
    public static class CartItemResponse {
        private Long id;
        private Long productId;
        private String productNom;
        private String productImage;
        private Double prixUnitaire;
        private Long variantId;
        private String variantInfo;
        private Integer quantite;
        private Integer stockDisponible;
        private Double sousTotal;
    }
}