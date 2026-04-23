package com.shopflow.backend.dto.order;

import com.shopflow.backend.entity.OrderStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class OrderStatusRequest {

    @NotNull(message = "Statut obligatoire")
    private OrderStatus statut;
}