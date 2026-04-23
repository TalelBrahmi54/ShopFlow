package com.shopflow.backend.dto.product;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class ProductResponse {
    private Long id;
    private String nom;
    private String description;
    private Double prix;
    private Double prixPromo;
    private Double pourcentageRemise;
    private Integer stock;
    private boolean actif;
    private String sellerNom;
    private Long sellerId;
    private List<String> categories;
    private List<String> images;
    private List<VariantResponse> variantes;
    private Double noteMoyenne;
    private LocalDateTime dateCreation;

    @Data
    @Builder
    public static class VariantResponse {
        private Long id;
        private String attribut;
        private String valeur;
        private Integer stockSupplementaire;
        private Double prixDelta;
    }
}