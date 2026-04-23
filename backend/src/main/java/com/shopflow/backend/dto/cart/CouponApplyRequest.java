package com.shopflow.backend.dto.cart;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CouponApplyRequest {

    @NotBlank(message = "Code coupon obligatoire")
    private String code;
}