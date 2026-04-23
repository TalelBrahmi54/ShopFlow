package com.shopflow.backend.dto.review;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class ReviewResponse {
    private Long id;
    private String customerNom;
    private Long productId;
    private Integer note;
    private String commentaire;
    private boolean approuve;
    private LocalDateTime dateCreation;
}