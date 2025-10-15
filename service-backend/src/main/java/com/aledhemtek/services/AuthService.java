package com.aledhemtek.services;

import com.aledhemtek.model.Client;
import com.aledhemtek.model.Role;
import com.aledhemtek.model.Salarie;
import com.aledhemtek.model.User;
import com.aledhemtek.repositories.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.aledhemtek.config.JwtUtil;
import com.aledhemtek.dto.AuthRequestDTO;
import com.aledhemtek.dto.AuthResponseDTO;
import com.aledhemtek.enums.AccountStatus;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class AuthService {
    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final ClientRepository clientRepository;
    private final SalarieRepository salarieRepository;
    public AuthService(JwtUtil jwtUtil, UserRepository userRepository, RoleRepository roleRepository, PasswordEncoder passwordEncoder, ClientRepository clientRepository, SalarieRepository salarieRepository) {
        this.jwtUtil = jwtUtil;
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.clientRepository = clientRepository;
        this.salarieRepository = salarieRepository;
    }

    //client registration
    public ResponseEntity<?> register(Client client) {
        // Check if a user with the provided email already exists in the database
        if (userRepository.findByEmail(client.getEmail()).isPresent()) {
            // If the email is already registered, return a 400 Bad Request response
            return ResponseEntity.badRequest().body("Email already exists");
        }
        // Encode the client's password before storing it in the database for security
        client.setPassword(passwordEncoder.encode(client.getPassword()));
        // Retrieve the CLIENT role from the database, or create it if it doesn't exis
        Role clientRole = roleRepository.findByName("CLIENT")
                .orElseGet(() -> roleRepository.save(new Role("CLIENT")));

        // Ensure that the client's roles list is initialized to avoid NullPointerException
        if (client.getRoles() == null) {
            client.setRoles(new ArrayList<>());
        }
        // Add the CLIENT role to the client's list of roles
        client.getRoles().add(clientRole);
        // Save the client (with encoded password and assigned role) to the database
        userRepository.save(client);
        // Return a 200 OK response indicating successful registration
        return ResponseEntity.ok("Client registered successfully");
    }


    public ResponseEntity<?> login(AuthRequestDTO dto) {
        // Extract email and password from the login request DTO
        String email = dto.getEmail();
        String password = dto.getPassword();

        // Try to find a user by the provided email
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            // If user is not found, return 401 Unauthorized with a generic error message
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Invalid email or password"));
        }

        User user = userOpt.get();
            // Validate the password using PasswordEncoder
        if (!passwordEncoder.matches(password, user.getPassword())) {
            // If the password is incorrect, return 401 Unauthorized
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Invalid email or password"));
        }
        // If the user is a Salarie, check that the account is approved before allowing login
        if (user instanceof Salarie) {
            Salarie salarie = (Salarie) user;
            if (salarie.getStatus() != AccountStatus.APPROVED) {
                // Reject login if the account is not yet approved
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("error", "Account not approved"));
            }
        }

        // Extract role names (authorities) from the user's assigned roles

        List<String> roles = user.getRoles()
                .stream()
                .map(Role::getAuthority)
                .toList();

        // Generate a JWT token for the authenticated user
        String token = jwtUtil.generateToken(user);
        // Create a response object that contains the JWT token and the user's roles
        AuthResponseDTO response = new AuthResponseDTO(token, roles);
        // Return the token and roles as a JSON response with HTTP 200 OK status
        return ResponseEntity.ok(response);  // Return JSON object, NOT a string

    }

    private UserDetails buildUserDetails(String email, String password, String role) {
        return new org.springframework.security.core.userdetails.User(
                email,
                password,
                List.of(new SimpleGrantedAuthority(role))
        );
    }
}
