package com.shopflow.backend.dto.dashboard;

import com.shopflow.backend.dto.order.OrderResponse;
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
public class AdminDashboardResponse {
    private Double totalRevenue;
    private List<ProductResponse> topProducts;
    private List<TopSellerDto> topSellers;
    private List<OrderResponse> recentOrders;
}
