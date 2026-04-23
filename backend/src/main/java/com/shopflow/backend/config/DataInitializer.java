package com.shopflow.backend.config;

import com.shopflow.backend.entity.*;
import com.shopflow.backend.repository.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final SellerProfileRepository sellerProfileRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final CouponRepository couponRepository;
    private final PasswordEncoder passwordEncoder;

    @Autowired
    public DataInitializer(
            UserRepository userRepository,
            SellerProfileRepository sellerProfileRepository,
            CategoryRepository categoryRepository,
            ProductRepository productRepository,
            CouponRepository couponRepository,
            @Lazy PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.sellerProfileRepository = sellerProfileRepository;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.couponRepository = couponRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        if (userRepository.existsByEmail("admin@shopflow.com")) {
            User admin = userRepository.findByEmail("admin@shopflow.com").get();
            admin.setRole(Role.ADMIN);
            admin.setActif(true);
            userRepository.save(admin);
            log.info("Compte admin mis à jour : admin@shopflow.com");
        } else {
            User admin = User.builder()
                    .email("admin@shopflow.com")
                    .motDePasse(passwordEncoder.encode("password123"))
                    .prenom("Admin")
                    .nom("ShopFlow")
                    .role(Role.ADMIN)
                    .actif(true)
                    .build();
            userRepository.save(admin);
            log.info("Compte admin créé : admin@shopflow.com / password123");
        }

        // Activation du compte Talel
        userRepository.findByEmail("talelbrahmi@gmail.com").ifPresent(u -> {
            u.setActif(true);
            userRepository.save(u);
            log.info("Compte Talel activé : talelbrahmi@gmail.com");
        });
    }
}