package com.shopflow.backend.dto.review;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ReviewRequest {

    @NotNull
    private Long productId;

    @Min(value = 1, message = "Note minimum 1")
    @Max(value = 5, message = "Note maximum 5")
    @NotNull
    private Integer note;

    private String commentaire;
}