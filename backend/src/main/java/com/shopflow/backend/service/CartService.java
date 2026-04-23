package com.shopflow.backend.service;

import com.shopflow.backend.dto.cart.CartItemRequest;
import com.shopflow.backend.entity.*;
import com.shopflow.backend.exception.BusinessException;
import com.shopflow.backend.exception.ResourceNotFoundException;
import com.shopflow.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final CouponService couponService;
    private final UserRepository userRepository;

    // Récupérer ou créer le panier du client
    public Cart getOrCreateCart(Long customerId) {
        return cartRepository.findByCustomerId(customerId)
                .orElseGet(() -> {
                    User customer = userRepository.findById(customerId)
                            .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable"));
                    Cart cart = Cart.builder().customer(customer).build();
                    return cartRepository.save(cart);
                });
    }

    @Transactional
    public Cart addItem(Long customerId, CartItemRequest request) {
        Cart cart = getOrCreateCart(customerId);

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Produit introuvable"));

        if (!product.isActif()) {
            throw new BusinessException("Produit non disponible");
        }

        ProductVariant variant = null;
        if (request.getVariantId() != null) {
            variant = productVariantRepository.findById(request.getVariantId())
                    .orElseThrow(() -> new ResourceNotFoundException("Variante introuvable"));
        }

        // Vérification stock
        int stockDispo = (variant != null)
                ? product.getStock() + variant.getStockSupplementaire()
                : product.getStock();

        if (request.getQuantite() > stockDispo) {
            throw new BusinessException("Stock insuffisant. Disponible : " + stockDispo);
        }

        // Vérifier si article déjà dans le panier
        Long variantId = variant != null ? variant.getId() : null;
        var existingItem = cartItemRepository
                .findByCartIdAndProductIdAndVariantId(cart.getId(), product.getId(), variantId);

        if (existingItem.isPresent()) {
            CartItem item = existingItem.get();
            int newQty = item.getQuantite() + request.getQuantite();
            if (newQty > stockDispo) {
                throw new BusinessException("Stock insuffisant. Disponible : " + stockDispo);
            }
            item.setQuantite(newQty);
            cartItemRepository.save(item);
        } else {
            CartItem item = CartItem.builder()
                    .cart(cart)
                    .product(product)
                    .variant(variant)
                    .quantite(request.getQuantite())
                    .build();
            cart.getItems().add(item);
        }

        return cartRepository.save(cart);
    }

    @Transactional
    public Cart updateItem(Long customerId, Long itemId, Integer quantite) {
        Cart cart = getOrCreateCart(customerId);

        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Article introuvable"));

        if (!item.getCart().getId().equals(cart.getId())) {
            throw new BusinessException("Article n'appartient pas à votre panier");
        }

        // Vérification stock
        int stockDispo = (item.getVariant() != null)
                ? item.getProduct().getStock() + item.getVariant().getStockSupplementaire()
                : item.getProduct().getStock();

        if (quantite > stockDispo) {
            throw new BusinessException("Stock insuffisant. Disponible : " + stockDispo);
        }

        item.setQuantite(quantite);
        cartItemRepository.save(item);
        return cartRepository.save(cart);
    }

    @Transactional
    public Cart removeItem(Long customerId, Long itemId) {
        Cart cart = getOrCreateCart(customerId);

        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Article introuvable"));

        if (!item.getCart().getId().equals(cart.getId())) {
            throw new BusinessException("Article n'appartient pas à votre panier");
        }

        cart.getItems().remove(item);
        cartItemRepository.delete(item);
        return cartRepository.save(cart);
    }

    @Transactional
    public Cart applyCoupon(Long customerId, String code) {
        Cart cart = getOrCreateCart(customerId);
        Coupon coupon = couponService.validate(code);
        cart.setCoupon(coupon);
        return cartRepository.save(cart);
    }

    @Transactional
    public Cart removeCoupon(Long customerId) {
        Cart cart = getOrCreateCart(customerId);
        cart.setCoupon(null);
        return cartRepository.save(cart);
    }

    // Calcul des totaux
    public double calculerSousTotal(Cart cart) {
        return cart.getItems().stream().mapToDouble(item -> {
            double prix = (item.getProduct().getPrixPromo() != null)
                    ? item.getProduct().getPrixPromo()
                    : item.getProduct().getPrix();
            if (item.getVariant() != null) {
                prix += item.getVariant().getPrixDelta();
            }
            return prix * item.getQuantite();
        }).sum();
    }

    public double calculerFraisLivraison(double sousTotal) {
        return sousTotal >= 100.0 ? 0.0 : 7.0;
    }

    public double calculerTotal(Cart cart) {
        double sousTotal = calculerSousTotal(cart);
        double remise = 0.0;
        if (cart.getCoupon() != null) {
            remise = couponService.calculerRemise(cart.getCoupon(), sousTotal);
        }
        double frais = calculerFraisLivraison(sousTotal);
        return sousTotal - remise + frais;
    }
}