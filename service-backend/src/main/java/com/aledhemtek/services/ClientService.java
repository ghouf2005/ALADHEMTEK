package com.aledhemtek.services;

import com.aledhemtek.model.Role;
import com.aledhemtek.repositories.RoleRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import com.aledhemtek.dto.ClientDTO;
import com.aledhemtek.interfaces.ClientInterface;
import com.aledhemtek.model.Client;
import com.aledhemtek.repositories.ClientRepository;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ClientService implements ClientInterface {

    private final ClientRepository clientRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    public ClientService(ClientRepository clientRepository, RoleRepository roleRepository, PasswordEncoder passwordEncoder) {
        this.clientRepository = clientRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }
    private ClientDTO mapToDTO(Client clt) {
        return new ClientDTO(
                clt.getId(),
                clt.getEmail(),
                clt.getFirstName(),
                clt.getLastName(),
                clt.getPhone(),
                clt.getDob(),
                clt.getCountry(),
                clt.getCity(),
                clt.getZip(),
                clt.getAddress(),
                clt.getPassword(),
                clt.getProfilePic()
        );
    }


    private Client mapToEntity(ClientDTO dto) {
        Client clt = new Client();
        clt.setEmail(dto.getEmail());
        clt.setFirstName(dto.getFirstName());
        clt.setLastName(dto.getLastName());
        clt.setPhone(dto.getPhone());
        clt.setDob(dto.getDob());
        clt.setCountry(dto.getCountry());
        clt.setCity(dto.getCity());
        clt.setZip(dto.getZip());
        clt.setAddress(dto.getAddress());
        clt.setPassword(passwordEncoder.encode(dto.getPassword()));
        return clt;
    }
    @Override
    public List<ClientDTO> getAllClients() {
        try {
            List<Client> clients = clientRepository.findAll();
            return clients.stream()
                    .map(this::mapToDTO)
                    .collect(Collectors.toList());
        } catch (Exception e) {
            e.printStackTrace();
            return List.of(); // return empty list on error
        }
    }

    @Override
    public ClientDTO getClientById(Long id) {
        try {
            Optional<Client> client = clientRepository.findById(id);
            return client.map(this::mapToDTO).orElse(null);
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    @Override
    public ClientDTO createClient(ClientDTO dto, MultipartFile file) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            System.out.println("🧾 Saving DTO: " + mapper.writeValueAsString(dto));
            System.out.println("📎 File: " + (file != null ? file.getOriginalFilename() : "null"));

            // Map the DTO to a Client entity
            Client client = mapToEntity(dto);

            // Handle profile picture upload if provided
            if (file != null && !file.isEmpty()) {
                String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
                Path uploadPath = Paths.get("file:uploads/profile-pictures");

                Files.createDirectories(uploadPath); // Ensure the directory exists
                file.transferTo(uploadPath.resolve(fileName).toFile()); // Save file to disk
                client.setProfilePic(fileName); // Set the profile picture filename
            }

            // Encode the password before storing it
            client.setPassword(passwordEncoder.encode(dto.getPassword()));

            // Assign CLIENT role to the new user
            Role clientRole = roleRepository.findByName("CLIENT")
                    .orElseGet(() -> roleRepository.save(new Role("CLIENT"))); // Create if not exists

            // Ensure roles list is initialized
            if (client.getRoles() == null) {
                client.setRoles(new ArrayList<>());
            }

            // Add the CLIENT role to the user's role list
            client.getRoles().add(clientRole);

            // Save the client entity in the database
            Client saved = clientRepository.save(client);

            // Convert the saved entity back to a DTO and return it
            return mapToDTO(saved);

        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Error in createClient: " + e.getMessage(), e);
        }
    }




    @Override
    public ClientDTO updateClient(Long id, ClientDTO dto) {
        try {
            Client client = clientRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Client not found"));
            mapToEntity(dto); // update existing entity
            Client updated = clientRepository.save(client);
            return mapToDTO(updated);
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    @Override
    public void deleteClient(Long id) {

    }
}
