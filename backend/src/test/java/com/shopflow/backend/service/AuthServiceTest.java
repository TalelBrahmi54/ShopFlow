package com.shopflow.backend.service;

import com.shopflow.backend.dto.auth.LoginRequest;
import com.shopflow.backend.entity.User;
import com.shopflow.backend.exception.BusinessException;
import com.shopflow.backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class AuthServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AuthService authService;

    @Test
    void testLogin_Success() {
        LoginRequest request = new LoginRequest();
        request.setEmail("test@test.com");
        request.setMotDePasse("password");

        User user = new User();
        user.setEmail("test@test.com");
        user.setMotDePasse("encodedPassword");
        user.setActif(true);

        when(userRepository.findByEmail("test@test.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("password", "encodedPassword")).thenReturn(true);

        User result = authService.login(request);

        assertNotNull(result);
        assertEquals("test@test.com", result.getEmail());
    }

    @Test
    void testLogin_WrongPassword() {
        LoginRequest request = new LoginRequest();
        request.setEmail("test@test.com");
        request.setMotDePasse("wrong");

        User user = new User();
        user.setEmail("test@test.com");
        user.setMotDePasse("encodedPassword");

        when(userRepository.findByEmail("test@test.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong", "encodedPassword")).thenReturn(false);

        assertThrows(BusinessException.class, () -> authService.login(request));
    }
}
