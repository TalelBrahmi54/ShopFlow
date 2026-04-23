package com.shopflow.backend.service;

import com.shopflow.backend.dto.order.OrderRequest;
import com.shopflow.backend.entity.*;
import com.shopflow.backend.exception.BusinessException;
import com.shopflow.backend.exception.ResourceNotFoundException;
import com.shopflow.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final AddressRepository addressRepository;
    private final ProductRepository productRepository;
    private final CouponRepository couponRepository;
    private final CartService cartService;

    @Transactional
    public Order createFromCart(Long customerId, OrderRequest request) {
        Cart cart = cartRepository.findByCustomerId(customerId)
                .orElseThrow(() -> new BusinessException("Panier introuvable"));

        if (cart.getItems().isEmpty()) {
            throw new BusinessException("Panier vide");
        }

        // Récupérer adresse
        Address address = addressRepository.findById(request.getAddressId())
                .orElseThrow(() -> new ResourceNotFoundException("Adresse introuvable"));

        // Vérification stock finale pour chaque article
        for (CartItem item : cart.getItems()) {
            int stockDispo = (item.getVariant() != null)
                    ? item.getProduct().getStock() + item.getVariant().getStockSupplementaire()
                    : item.getProduct().getStock();

            if (item.getQuantite() > stockDispo) {
                throw new BusinessException("Stock insuffisant pour : "
                        + item.getProduct().getNom());
            }
        }

        // Calcul des montants
        double sousTotal = cartService.calculerSousTotal(cart);
        double remise = 0.0;
        if (cart.getCoupon() != null) {
            remise = cartService.calculerFraisLivraison(sousTotal);
        }
        double fraisLivraison = cartService.calculerFraisLivraison(sousTotal);
        double totalTTC = sousTotal - remise + fraisLivraison;

        // Construire adresse en string snapshot
        String adresseSnapshot = address.getRue() + ", " + address.getVille()
                + " " + address.getCodePostal() + ", " + address.getPays();

        // Créer la commande
        Order order = Order.builder()
                .customer(cart.getCustomer())
                .numeroCommande(generateNumeroCommande())
                .statut(OrderStatus.PENDING)
                .adresseLivraison(adresseSnapshot)
                .sousTotal(sousTotal)
                .fraisLivraison(fraisLivraison)
                .totalTTC(totalTTC)
                .coupon(cart.getCoupon())
                .build();

        // Créer les lignes de commande + décrémenter le stock
        for (CartItem item : cart.getItems()) {
            double prixUnitaire = (item.getProduct().getPrixPromo() != null)
                    ? item.getProduct().getPrixPromo()
                    : item.getProduct().getPrix();

            if (item.getVariant() != null) {
                prixUnitaire += item.getVariant().getPrixDelta();
            }

            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .product(item.getProduct())
                    .variant(item.getVariant())
                    .quantite(item.getQuantite())
                    .prixUnitaire(prixUnitaire)
                    .build();

            order.getItems().add(orderItem);

            // Décrémenter le stock
            Product product = item.getProduct();
            product.setStock(product.getStock() - item.getQuantite());
            productRepository.save(product);

            // Incrémenter usages coupon
            if (cart.getCoupon() != null) {
                Coupon coupon = cart.getCoupon();
                coupon.setUsagesActuels(coupon.getUsagesActuels() + 1);
                couponRepository.save(coupon);
            }
        }

        Order savedOrder = orderRepository.save(order);

        // Vider le panier
        cart.getItems().clear();
        cart.setCoupon(null);
        cartRepository.save(cart);

        return savedOrder;
    }

    public Order findById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Commande introuvable : " + id));
    }

    public Page<Order> findByCustomer(Long customerId, Pageable pageable) {
        return orderRepository.findByCustomerId(customerId, pageable);
    }

    public Page<Order> findAll(Pageable pageable) {
        return orderRepository.findAll(pageable);
    }

    @Transactional
    public Order updateStatut(Long id, OrderStatus statut) {
        Order order = findById(id);
        order.setStatut(statut);
        order.setNew(true);
        return orderRepository.save(order);
    }

    @Transactional
    public Order cancel(Long id, Long customerId) {
        Order order = findById(id);

        if (!order.getCustomer().getId().equals(customerId)) {
            throw new BusinessException("Cette commande ne vous appartient pas");
        }

        if (order.getStatut() != OrderStatus.PENDING && order.getStatut() != OrderStatus.PAID) {
            throw new BusinessException("Commande non annulable au statut : " + order.getStatut());
        }

        // Remettre le stock
        order.getItems().forEach(item -> {
            Product product = item.getProduct();
            product.setStock(product.getStock() + item.getQuantite());
            productRepository.save(product);
        });

        order.setStatut(OrderStatus.CANCELLED);
        return orderRepository.save(order);
    }

    // Génération numéro unique ORD-2024-XXXXX
    private String generateNumeroCommande() {
        String year = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy"));
        String numero;
        do {
            int random = new Random().nextInt(99999) + 1;
            numero = String.format("ORD-%s-%05d", year, random);
        } while (orderRepository.existsByNumeroCommande(numero));
        return numero;
    }
}