package com.aledhemtek.controllers;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.aledhemtek.dto.AuthRequestDTO;
import com.aledhemtek.model.Client;
import com.aledhemtek.services.AuthService;


@RestController
@RequestMapping("/api")
public class AuthController {
    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody Client client) {
        return authService.register(client);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequestDTO authRequestdto) {
        return authService.login(authRequestdto);
    }

    /*@PostMapping("/admin/create-admin")
    //@PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createAdmin(@Valid @RequestBody Admin admin) {
        return authService.createAdmin(admin);
    }*/

}
