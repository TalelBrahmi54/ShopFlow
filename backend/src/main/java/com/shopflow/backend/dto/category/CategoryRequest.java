package com.shopflow.backend.dto.category;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CategoryRequest {

    @NotBlank(message = "Nom obligatoire")
    private String nom;

    private String description;
    private Long parentId; // null = catégorie racine
}