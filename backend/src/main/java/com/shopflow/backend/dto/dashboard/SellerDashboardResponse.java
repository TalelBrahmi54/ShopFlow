package com.shopflow.backend.dto.dashboard;

import com.shopflow.backend.dto.product.ProductResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SellerDashboardResponse {
    private Double totalRevenue;
    private Long pendingOrdersCount;
    private Long stockAlertCount;
    private Long totalOrdersCount;
    private Double averageOrderValue;
    private Long productsCount;
    private List<ProductResponse> lowStockProducts;
}
