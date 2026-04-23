package com.shopflow.backend.service;

import com.shopflow.backend.dto.dashboard.AdminDashboardResponse;
import com.shopflow.backend.dto.dashboard.SellerDashboardResponse;
import com.shopflow.backend.dto.dashboard.TopSellerDto;
import com.shopflow.backend.dto.order.OrderResponse;
import com.shopflow.backend.dto.product.ProductResponse;
import com.shopflow.backend.entity.OrderStatus;
import com.shopflow.backend.entity.Product;
import com.shopflow.backend.entity.User;
import com.shopflow.backend.repository.OrderItemRepository;
import com.shopflow.backend.repository.OrderRepository;
import com.shopflow.backend.repository.ProductRepository;
import com.shopflow.backend.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductRepository productRepository;
    private final ReviewRepository reviewRepository;

    @Value("${dashboard.recent-orders.limit:5}")
    private int recentOrdersLimit;

    private static final int LOW_STOCK_THRESHOLD = 5;

    @Transactional(readOnly = true)
    public AdminDashboardResponse getAdminDashboard() {
        Double totalRevenue = orderRepository.sumTotalRevenue();
        if (totalRevenue == null) totalRevenue = 0.0;

        List<ProductResponse> topProducts = productRepository.findTopSelling(PageRequest.of(0, 5))
                .stream().map(this::mapToProductResponse).collect(Collectors.toList());

        List<TopSellerDto> topSellers = orderItemRepository.findTopSellers(PageRequest.of(0, 5))
                .stream().map(obj -> {
                    User seller = (User) obj[0];
                    Double revenue = (Double) obj[1];
                    return TopSellerDto.builder()
                            .sellerId(seller.getId())
                            .nom(seller.getPrenom() + " " + seller.getNom())
                            .boutique(seller.getSellerProfile() != null ? seller.getSellerProfile().getNomBoutique() : "N/A")
                            .revenue(revenue)
                            .build();
                }).collect(Collectors.toList());

        List<OrderResponse> recentOrders = orderRepository.findAll(PageRequest.of(0, recentOrdersLimit, Sort.by("dateCommande").descending()))
                .getContent().stream().map(this::mapToOrderResponse).collect(Collectors.toList());

        return AdminDashboardResponse.builder()
                .totalRevenue(totalRevenue)
                .topProducts(topProducts)
                .topSellers(topSellers)
                .recentOrders(recentOrders)
                .build();
    }

    @Transactional(readOnly = true)
    public SellerDashboardResponse getSellerDashboard(Long sellerId) {
        Double totalRevenue = orderItemRepository.sumSellerRevenue(sellerId);
        if (totalRevenue == null) totalRevenue = 0.0;

        Long pendingOrdersCount = orderRepository.countBySellerAndStatut(sellerId, OrderStatus.PENDING);
        
        List<Product> lowStockEntities = productRepository.findBySellerIdAndStockLessThan(sellerId, LOW_STOCK_THRESHOLD);
        List<ProductResponse> lowStockProducts = lowStockEntities.stream()
                .map(this::mapToProductResponse).collect(Collectors.toList());

        Long totalOrdersCount = orderRepository.countBySeller(sellerId);
        Double averageOrderValue = (totalOrdersCount != null && totalOrdersCount > 0) ? totalRevenue / totalOrdersCount : 0.0;
        Long productsCount = productRepository.countBySellerId(sellerId);

        return SellerDashboardResponse.builder()
                .totalRevenue(totalRevenue)
                .pendingOrdersCount(pendingOrdersCount)
                .stockAlertCount((long) lowStockEntities.size())
                .totalOrdersCount(totalOrdersCount)
                .averageOrderValue(averageOrderValue)
                .productsCount(productsCount)
                .lowStockProducts(lowStockProducts)
                .build();
    }

    // Mappers privés (pour éviter de dupliquer la logique complexe ou dépendre trop des contrôleurs)
    private ProductResponse mapToProductResponse(Product p) {
        return ProductResponse.builder()
                .id(p.getId())
                .nom(p.getNom())
                .prix(p.getPrix())
                .prixPromo(p.getPrixPromo())
                .stock(p.getStock())
                .actif(p.isActif())
                .images(p.getImages())
                .noteMoyenne(reviewRepository.findAverageNoteByProductId(p.getId()))
                .build();
    }

    private OrderResponse mapToOrderResponse(com.shopflow.backend.entity.Order o) {
        return OrderResponse.builder()
                .id(o.getId())
                .numeroCommande(o.getNumeroCommande())
                .statut(o.getStatut().name())
                .totalTTC(o.getTotalTTC())
                .dateCommande(o.getDateCommande())
                .build();
    }
}
