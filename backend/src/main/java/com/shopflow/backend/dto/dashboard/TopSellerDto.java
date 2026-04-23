package com.shopflow.backend.dto.dashboard;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TopSellerDto {
    private Long sellerId;
    private String nom;
    private String boutique;
    private Double revenue;
}
