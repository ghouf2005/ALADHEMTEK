package com.aledhemtek.controllers;

import com.aledhemtek.model.Client;
import com.aledhemtek.repositories.ClientRepository;
import com.aledhemtek.dto.ClientDTO;
import com.aledhemtek.dto.UpdateClientDTO;
import com.aledhemtek.services.ClientService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/clients")
public class ClientController {
    private final ClientService clientService;
    private final ClientRepository clientRepository;

    public ClientController(ClientService clientService, ClientRepository clientRepository) {
        this.clientService = clientService;
        this.clientRepository = clientRepository;
    }

    @GetMapping("get-all-clients")
    public ResponseEntity<?> getAllClients() {
        try {
            List<ClientDTO> clients = clientService.getAllClients();
            return ResponseEntity.ok(clients);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to fetch clients"));
        }
    }

    @GetMapping("get-client/{id}")
    public ResponseEntity<?> getClientById(@PathVariable Long id) {
        try {
            ClientDTO client = clientService.getClientById(id);
            if (client != null) {
                return ResponseEntity.ok(client);
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Client not found"));
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to fetch client"));
        }
    }

    //update Profile
    @PutMapping("update-client/{id}")
    public ResponseEntity<?> updateClient(@PathVariable Long id, @RequestBody ClientDTO dto) {
        try {
            ClientDTO updated = clientService.updateClient(id, dto);
            if (updated != null) {
                return ResponseEntity.ok(updated);
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Client not found"));
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to update client"));
        }
    }

    // register client
    /*@PostMapping("/save-client")
    public ResponseEntity<?> saveClient(@ModelAttribute ClientDTO dto) {
        clientService.createClient(dto);
        return ResponseEntity.ok().build();
    }*/
    @PostMapping("/save-client")
    public ResponseEntity<Map<String, Object>> registerClient(
            @RequestParam("firstName") String firstName,
            @RequestParam("lastName") String lastName,
            @RequestParam("email") String email,
            @RequestParam("password") String password,
            @RequestParam(value = "phone", required = false) String phone,
            @RequestParam(value = "dob", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) Date dob,
            @RequestParam(value = "country", required = false) String country,
            @RequestParam(value = "city", required = false) String city,
            @RequestParam(value = "zip", required = false) String zip,
            @RequestParam(value = "address", required = false) String address,
            @RequestParam(value = "profilePic", required = false) MultipartFile profilePic
    ) {
        try {
            if (firstName == null || lastName == null || email == null || password == null) {
                Map<String, Object> error = new HashMap<>();
                error.put("message", "Missing required fields");
                return ResponseEntity.badRequest().body(error);
            }

            ClientDTO dto = new ClientDTO();
            dto.setFirstName(firstName);
            dto.setLastName(lastName);
            dto.setEmail(email);
            dto.setPassword(password);
            dto.setCity(city);
            dto.setCountry(country);
            dto.setAddress(address);
            dto.setDob(dob);
            try {
                dto.setPhone(phone != null ? Integer.parseInt(phone) : null);
                dto.setZip(zip != null ? Integer.parseInt(zip) : null);
            } catch (NumberFormatException ex) {
                Map<String, Object> error = new HashMap<>();
                error.put("message", "Invalid phone or zip format");
                error.put("error", ex.getMessage());
                return ResponseEntity.badRequest().body(error);
            }

            ClientDTO savedClient = clientService.createClient(dto, profilePic);

            Map<String, Object> success = new HashMap<>();
            success.put("message", "Client registered successfully");
            success.put("client", savedClient);
            return ResponseEntity.status(HttpStatus.CREATED).body(success);


        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", "Unexpected error");
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    //delete account
    @DeleteMapping("delete-client/{id}")
    public ResponseEntity<?> deleteClient(@PathVariable Long id) {
        try {
            clientService.deleteClient(id);
            return ResponseEntity.ok(Map.of("message", "Client deleted successfully"));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to delete client"));
        }
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<Client> getCurrentClient(Authentication authentication) {
        String email = authentication.getName();
        Client client = clientRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Client not found"));
        return ResponseEntity.ok(client);
    }

    @PutMapping("/update-profile")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<Client> updateProfile(
            Authentication authentication,
            @RequestBody UpdateClientDTO updateDto) {

        String email = authentication.getName();
        Client client = clientRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Client not found"));

        client.setFirstName(updateDto.getFirstName());
        client.setLastName(updateDto.getLastName());
        try {
            client.setPhone(updateDto.getTelephone() != null ? Integer.parseInt(updateDto.getTelephone()) : null);
        } catch (NumberFormatException e) {
            throw new RuntimeException("Invalid phone number format", e);
        }
        try {
            client.setZip(updateDto.getZip() != null ? Integer.parseInt(updateDto.getZip()) : null);
        } catch (NumberFormatException e) {
            throw new RuntimeException("Invalid zip code format", e);
        }
        client.setDob(updateDto.getDob() != null ? java.sql.Date.valueOf(updateDto.getDob()) : null);
        client.setCountry(updateDto.getCountry());
        client.setCity(updateDto.getCity());
        client.setAddress(updateDto.getAddress());
        client.setProfilePic(updateDto.getProfilePic());

        clientRepository.save(client);
        return ResponseEntity.ok(client);
    }
}
