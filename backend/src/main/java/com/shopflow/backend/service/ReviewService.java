package com.shopflow.backend.service;

import com.shopflow.backend.dto.review.ReviewRequest;
import com.shopflow.backend.entity.*;
import com.shopflow.backend.exception.BusinessException;
import com.shopflow.backend.exception.ResourceNotFoundException;
import com.shopflow.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public List<Review> findByProduct(Long productId) {
        return reviewRepository.findByProductIdAndApprouveTrue(productId);
    }

    @Transactional
    public Review create(ReviewRequest request, Long customerId) {
        // Vérifier achat
        if (!reviewRepository.hasCustomerBoughtProduct(customerId, request.getProductId())) {
            throw new BusinessException("Vous devez acheter ce produit avant de laisser un avis");
        }

        // Vérifier avis unique
        if (reviewRepository.findByCustomerIdAndProductId(customerId, request.getProductId()).isPresent()) {
            throw new BusinessException("Vous avez déjà laissé un avis sur ce produit");
        }

        User customer = userRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable"));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Produit introuvable"));

        Review review = Review.builder()
                .customer(customer)
                .product(product)
                .note(request.getNote())
                .commentaire(request.getCommentaire())
                .approuve(false)
                .build();

        return reviewRepository.save(review);
    }

    @Transactional
    public void approve(Long id) {
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Avis introuvable : " + id));
        review.setApprouve(true);
        reviewRepository.save(review);
    }
}