package com.shopflow.backend.dto.coupon;

import com.shopflow.backend.entity.Coupon.CouponType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class CouponRequest {

    @NotBlank(message = "Code obligatoire")
    private String code;

    @NotNull(message = "Type obligatoire")
    private CouponType type;

    @NotNull
    @Min(value = 0)
    private Double valeur;

    private LocalDateTime dateExpiration;
    private Integer usagesMax;
}