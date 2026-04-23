package com.shopflow.backend.service;

import com.shopflow.backend.dto.auth.LoginRequest;
import com.shopflow.backend.dto.auth.RegisterRequest;
import java.time.LocalDateTime;
import java.util.UUID;
import com.shopflow.backend.entity.Role;
import com.shopflow.backend.entity.SellerProfile;
import com.shopflow.backend.entity.User;
import com.shopflow.backend.exception.BusinessException;
import com.shopflow.backend.repository.SellerProfileRepository;
import com.shopflow.backend.repository.UserRepository;
import com.shopflow.backend.security.JwtService;
import com.shopflow.backend.security.UserDetailsServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final SellerProfileRepository sellerProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final UserDetailsServiceImpl userDetailsService;

    @Transactional
    public User register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BusinessException("Email déjà utilisé : " + request.getEmail());
        }

        User user = User.builder()
                .email(request.getEmail())
                .motDePasse(passwordEncoder.encode(request.getMotDePasse()))
                .prenom(request.getPrenom())
                .nom(request.getNom())
                .role(request.getRole())
                .actif(true)
                .build();

        user = userRepository.save(user);

        if (request.getRole() == Role.SELLER) {
            if (request.getNomBoutique() == null || request.getNomBoutique().isBlank()) {
                throw new BusinessException("Nom de boutique obligatoire pour un vendeur");
            }
            SellerProfile profile = SellerProfile.builder()
                    .user(user)
                    .nomBoutique(request.getNomBoutique())
                    .description(request.getDescriptionBoutique())
                    .logo(request.getLogo())
                    .build();
            sellerProfileRepository.save(profile);
        }

        return user;
    }

    public User login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BusinessException("Email ou mot de passe incorrect"));

        if (!passwordEncoder.matches(request.getMotDePasse(), user.getMotDePasse())) {
            throw new BusinessException("Email ou mot de passe incorrect");
        }

        if (!user.isActif()) {
            throw new BusinessException("Compte désactivé, contactez l'administrateur");
        }

        return user;
    }

    // Générer access token
    public String generateAccessToken(User user) {
        var userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        return jwtService.generateAccessToken(userDetails);
    }

    @Transactional
    public void initiatePasswordReset(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BusinessException("Aucun utilisateur trouvé avec cet email"));

        String token = UUID.randomUUID().toString();
        user.setResetToken(token);
        user.setResetTokenExpiration(LocalDateTime.now().plusHours(1));
        userRepository.save(user);
        System.out.println("DEBUG: Token reset for " + email + " : " + token);
    }

    @Transactional
    public void resetPassword(String token, String newPassword) {
        User user = userRepository.findByResetToken(token)
                .orElseThrow(() -> new BusinessException("Token invalide ou expiré"));

        if (user.getResetTokenExpiration().isBefore(LocalDateTime.now())) {
            throw new BusinessException("Token expiré");
        }

        user.setMotDePasse(passwordEncoder.encode(newPassword));
        user.setResetToken(null);
        user.setResetTokenExpiration(null);
        userRepository.save(user);
    }

    // Générer refresh token
    public String generateRefreshToken(User user) {
        var userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        return jwtService.generateRefreshToken(userDetails);
    }

    // Rafraîchir le token
    public String refreshAccessToken(String refreshToken) {
        String email = jwtService.extractEmail(refreshToken);
        var userDetails = userDetailsService.loadUserByUsername(email);

        if (!jwtService.isTokenValid(refreshToken, userDetails)) {
            throw new BusinessException("Refresh token invalide ou expiré");
        }

        return jwtService.generateAccessToken(userDetails);
    }
}