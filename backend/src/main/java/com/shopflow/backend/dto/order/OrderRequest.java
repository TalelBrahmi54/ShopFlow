package com.shopflow.backend.dto.order;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class OrderRequest {

    @NotNull(message = "Adresse de livraison obligatoire")
    private Long addressId;

    private String couponCode;
}