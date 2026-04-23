package com.shopflow.backend.dto.product;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.util.List;

@Data
public class ProductRequest {

    @NotBlank(message = "Nom obligatoire")
    private String nom;

    private String description;

    @NotNull(message = "Prix obligatoire")
    @Min(value = 0, message = "Prix doit être positif")
    private Double prix;

    private Double prixPromo;

    @Min(value = 0, message = "Stock doit être positif")
    private Integer stock = 0;

    private List<Long> categoryIds;
    private List<String> images;
    private List<ProductVariantRequest> variantes;
}