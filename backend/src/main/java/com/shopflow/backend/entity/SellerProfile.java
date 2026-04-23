package com.shopflow.backend.entity;

import jakarta.persistence.*;
import lombok.*;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "seller_profiles")

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class SellerProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnore
    private User user;

    private String nomBoutique;
    private String description;
    private String logo;
    private Double note;
}