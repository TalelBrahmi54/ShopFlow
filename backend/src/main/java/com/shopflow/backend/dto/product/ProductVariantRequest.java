package com.shopflow.backend.dto.product;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ProductVariantRequest {

    @NotBlank
    private String attribut;

    @NotBlank
    private String valeur;

    private Integer stockSupplementaire = 0;
    private Double prixDelta = 0.0;
}