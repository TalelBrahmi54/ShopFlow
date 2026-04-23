package com.shopflow.backend.controller;

import com.shopflow.backend.dto.user.AddressRequest;
import com.shopflow.backend.dto.user.UserResponse;
import com.shopflow.backend.entity.Address;
import com.shopflow.backend.entity.User;
import com.shopflow.backend.security.SecurityUtils;
import com.shopflow.backend.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final SecurityUtils securityUtils;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserResponse>> findAll() {
        return ResponseEntity.ok(userService.findAll()
                .stream().map(this::toResponse).collect(Collectors.toList()));
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> getMe() {
        User user = securityUtils.getCurrentUser();
        return ResponseEntity.ok(toResponse(user));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponse> findById(@PathVariable Long id) {
        return ResponseEntity.ok(toResponse(userService.findById(id)));
    }

    @PutMapping("/{id}/toggle")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> toggleActif(@PathVariable Long id) {
        userService.toggleActif(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/me/addresses")
    public ResponseEntity<Address> addAddress(
            @Valid @RequestBody AddressRequest request) {
        Long userId = securityUtils.getCurrentUserId();
        Address address = userService.addAddress(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(address);
    }

    @GetMapping("/me/addresses")
    public ResponseEntity<List<Address>> getAddresses() {
        Long userId = securityUtils.getCurrentUserId();
        return ResponseEntity.ok(userService.getAddresses(userId));
    }

    @DeleteMapping("/me/addresses/{addressId}")
    public ResponseEntity<Void> deleteAddress(@PathVariable Long addressId) {
        userService.deleteAddress(addressId);
        return ResponseEntity.noContent().build();
    }

    private UserResponse toResponse(User u) {
        return UserResponse.builder()
                .id(u.getId())
                .email(u.getEmail())
                .prenom(u.getPrenom())
                .nom(u.getNom())
                .role(u.getRole().name())
                .actif(u.isActif())
                .dateCreation(u.getDateCreation())
                .build();
    }
}