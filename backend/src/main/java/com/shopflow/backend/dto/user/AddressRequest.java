package com.shopflow.backend.dto.user;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AddressRequest {

    @NotBlank
    private String prenom;
    @NotBlank
    private String nom;

    @NotBlank(message = "Rue obligatoire")
    private String rue;

    @NotBlank(message = "Ville obligatoire")
    private String ville;

    @NotBlank(message = "Code postal obligatoire")
    private String codePostal;

    @NotBlank(message = "Pays obligatoire")
    private String pays;

    @NotBlank
    private String telephone;

    private boolean principal = false;
}