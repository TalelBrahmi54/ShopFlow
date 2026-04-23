package com.shopflow.backend.controller;

import com.shopflow.backend.dto.dashboard.AdminDashboardResponse;
import com.shopflow.backend.dto.dashboard.SellerDashboardResponse;
import com.shopflow.backend.security.SecurityUtils;
import com.shopflow.backend.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard", description = "API pour les statistiques des tableaux de bord Admin et Vendeur")
public class DashboardController {

    private final DashboardService dashboardService;
    private final SecurityUtils securityUtils;

    @GetMapping("/admin")
    @Operation(summary = "Statistiques globales pour l'administrateur", 
               description = "Retourne le CA global, les top produits (volume), les top vendeurs (par CA) et les dernières commandes.")
    public ResponseEntity<AdminDashboardResponse> getAdminDashboard() {
        return ResponseEntity.ok(dashboardService.getAdminDashboard());
    }

    @GetMapping("/seller")
    @Operation(summary = "Statistiques pour le vendeur connecté", 
               description = "Retourne les revenus, les commandes en attente et les alertes de stock faible (seuil < 5).")
    public ResponseEntity<SellerDashboardResponse> getSellerDashboard() {
        Long sellerId = securityUtils.getCurrentUserId();
        return ResponseEntity.ok(dashboardService.getSellerDashboard(sellerId));
    }
}
