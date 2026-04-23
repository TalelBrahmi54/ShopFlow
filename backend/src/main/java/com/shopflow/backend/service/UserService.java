package com.shopflow.backend.service;

import com.shopflow.backend.dto.user.AddressRequest;
import com.shopflow.backend.entity.Address;
import com.shopflow.backend.entity.User;
import com.shopflow.backend.exception.ResourceNotFoundException;
import com.shopflow.backend.repository.AddressRepository;
import com.shopflow.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final AddressRepository addressRepository;

    public User findById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable : " + id));
    }

    public List<User> findAll() {
        return userRepository.findAll();
    }

    @Transactional
    public void toggleActif(Long id) {
        User user = findById(id);
        user.setActif(!user.isActif());
        userRepository.save(user);
    }

    @Transactional
    public Address addAddress(Long userId, AddressRequest request) {
        User user = findById(userId);

        // Si adresse principale, désactiver les autres
        if (request.isPrincipal()) {
            addressRepository.findByUserId(userId)
                    .forEach(a -> {
                        a.setPrincipal(false);
                        addressRepository.save(a);
                    });
        }

        Address address = Address.builder()
                .user(user)
                .prenom(request.getPrenom())
                .nom(request.getNom())
                .rue(request.getRue())
                .ville(request.getVille())
                .codePostal(request.getCodePostal())
                .pays(request.getPays())
                .telephone(request.getTelephone())
                .principal(request.isPrincipal())
                .build();

        return addressRepository.save(address);
    }

    public List<Address> getAddresses(Long userId) {
        return addressRepository.findByUserId(userId);
    }

    @Transactional
    public void deleteAddress(Long addressId) {
        if (!addressRepository.existsById(addressId)) {
            throw new ResourceNotFoundException("Adresse introuvable : " + addressId);
        }
        addressRepository.deleteById(addressId);
    }
}