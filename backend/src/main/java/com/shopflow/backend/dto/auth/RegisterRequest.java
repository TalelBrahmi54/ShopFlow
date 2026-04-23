package com.shopflow.backend.dto.auth;

import com.shopflow.backend.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequest {

    @Email(message = "Email invalide")
    @NotBlank(message = "Email obligatoire")
    private String email;

    @NotBlank(message = "Mot de passe obligatoire")
    @Size(min = 8, message = "Mot de passe minimum 8 caractères")
    private String motDePasse;

    @NotBlank(message = "Prénom obligatoire")
    private String prenom;

    @NotBlank(message = "Nom obligatoire")
    private String nom;

    @NotNull(message = "Rôle obligatoire")
    private Role role; // CUSTOMER ou SELLER

    // Champs vendeur (obligatoires si role = SELLER)
    private String nomBoutique;
    private String descriptionBoutique;
    private String logo;
}