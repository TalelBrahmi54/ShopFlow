package com.shopflow.backend.service;

import com.shopflow.backend.dto.coupon.CouponRequest;
import com.shopflow.backend.entity.Coupon;
import com.shopflow.backend.exception.BusinessException;
import com.shopflow.backend.exception.ResourceNotFoundException;
import com.shopflow.backend.repository.CouponRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CouponService {

    private final CouponRepository couponRepository;

    public List<Coupon> findAll() {
        return couponRepository.findAll();
    }

    public Coupon validate(String code) {
        Coupon coupon = couponRepository.findByCode(code)
                .orElseThrow(() -> new BusinessException("Code promo invalide : " + code));

        if (!coupon.isActif()) {
            throw new BusinessException("Code promo désactivé");
        }
        if (coupon.getDateExpiration() != null &&
                coupon.getDateExpiration().isBefore(LocalDateTime.now())) {
            throw new BusinessException("Code promo expiré");
        }
        if (coupon.getUsagesMax() != null &&
                coupon.getUsagesActuels() >= coupon.getUsagesMax()) {
            throw new BusinessException("Code promo épuisé");
        }

        return coupon;
    }

    @Transactional
    public Coupon create(CouponRequest request) {
        if (couponRepository.existsByCode(request.getCode())) {
            throw new BusinessException("Code déjà existant : " + request.getCode());
        }

        Coupon coupon = Coupon.builder()
                .code(request.getCode())
                .type(request.getType())
                .valeur(request.getValeur())
                .dateExpiration(request.getDateExpiration())
                .usagesMax(request.getUsagesMax())
                .actif(true)
                .build();

        return couponRepository.save(coupon);
    }

    @Transactional
    public void delete(Long id) {
        if (!couponRepository.existsById(id)) {
            throw new ResourceNotFoundException("Coupon introuvable : " + id);
        }
        couponRepository.deleteById(id);
    }

    // Calcul de la remise
    public Double calculerRemise(Coupon coupon, Double sousTotal) {
        if (coupon.getType() == Coupon.CouponType.PERCENT) {
            return sousTotal * (coupon.getValeur() / 100);
        } else {
            return Math.min(coupon.getValeur(), sousTotal);
        }
    }
}