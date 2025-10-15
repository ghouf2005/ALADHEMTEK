package com.aledhemtek.services;

import com.aledhemtek.repositories.ReservationRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import com.aledhemtek.dto.SalarieDTO;
import com.aledhemtek.enums.AccountStatus;
import com.aledhemtek.interfaces.SalarieInterface;
import com.aledhemtek.model.Role;
import com.aledhemtek.model.Salarie;
import com.aledhemtek.repositories.RoleRepository;
import com.aledhemtek.repositories.SalarieRepository;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.ZonedDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class SalarieServiceImpl implements SalarieInterface {
    private final SalarieRepository salarieRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final ReservationRepository reservationRepository;

    public SalarieServiceImpl(SalarieRepository salarieRepository, RoleRepository roleRepository, PasswordEncoder passwordEncoder, ReservationRepository reservationRepository) {
        this.salarieRepository = salarieRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.reservationRepository = reservationRepository;
    }

    private SalarieDTO mapToDTO(Salarie s) {
        SalarieDTO dto = new SalarieDTO();
        dto.setId(s.getId());
        dto.setEmail(s.getEmail());
        dto.setFirstName(s.getFirstName());
        dto.setLastName(s.getLastName());
        dto.setPhone(s.getPhone());
        dto.setDob(s.getDob());
        dto.setCountry(s.getCountry());
        dto.setCity(s.getCity());
        dto.setZip(s.getZip());
        dto.setAddress(s.getAddress());
        dto.setProfession(s.getProfession());
        dto.setStatus(s.getStatus());
        dto.setExp(s.getExp());
        dto.setCompanyName(s.getCompanyName());
        dto.setPassword(null); // do not expose password
        dto.setProfilePic(s.getProfilePic());
        dto.setResumePath(s.getResumePath());
        // profilePicFile and resume are transient, not needed here
        return dto;
    }




    private Salarie mapToEntity(SalarieDTO dto) {
        Salarie salarie = new Salarie();
        salarie.setEmail(dto.getEmail());
        salarie.setFirstName(dto.getFirstName());
        salarie.setLastName(dto.getLastName());
        salarie.setPhone(dto.getPhone());
        salarie.setDob(dto.getDob());
        salarie.setCountry(dto.getCountry());
        salarie.setCity(dto.getCity());
        salarie.setZip(dto.getZip());
        salarie.setAddress(dto.getAddress());
        salarie.setProfession(dto.getProfession());
        salarie.setExp(dto.getExp());
        salarie.setCompanyName(dto.getCompanyName());
        salarie.setStatus(AccountStatus.PENDING);

        // 🔁 Corrected: Use the actual uploaded file
        MultipartFile profilePicFile = dto.getProfilePicFile();
        if (profilePicFile != null && !profilePicFile.isEmpty()) {
            try {
                String fileName = UUID.randomUUID() + "_" + profilePicFile.getOriginalFilename();
                Path uploadDir = Paths.get("uploads/profile-pics");
                Files.createDirectories(uploadDir);
                profilePicFile.transferTo(uploadDir.resolve(fileName));
                salarie.setProfilePic(fileName); // save the file name in DB
            } catch (IOException e) {
                throw new RuntimeException("Error saving profile picture", e);
            }
        }

        // 🔁 Handle resume upload
        MultipartFile resumeFile = dto.getResume();
        if (resumeFile != null && !resumeFile.isEmpty()) {
            try {
                String fileName = UUID.randomUUID() + "_" + resumeFile.getOriginalFilename();
                Path uploadDir = Paths.get("uploads/resumes");
                Files.createDirectories(uploadDir);
                resumeFile.transferTo(uploadDir.resolve(fileName));
                salarie.setResumePath(fileName);
            } catch (IOException e) {
                throw new RuntimeException("Error saving resume", e);
            }
        }

        return salarie;
    }



    //create an account with consultant role
    //wait for admin approval
    public ResponseEntity<?> createSalarie(SalarieDTO dto) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            System.out.println("🧾 Saving Salarie DTO: " + mapper.writeValueAsString(dto));
            System.out.println("📎 ProfilePic: " + (dto.getProfilePicFile() != null ? dto.getProfilePicFile().getOriginalFilename() : "null"));
            System.out.println("📎 Resume: " + (dto.getResume() != null ? dto.getResume().getOriginalFilename() : "null"));

            // Check if email already exists
            if (salarieRepository.findByEmail(dto.getEmail()).isPresent()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email already exists"));
            }

            // Manual mapping
            Salarie salarie = new Salarie();
            salarie.setFirstName(dto.getFirstName());
            salarie.setLastName(dto.getLastName());
            salarie.setEmail(dto.getEmail());
            salarie.setPhone(dto.getPhone());
            salarie.setDob(dto.getDob());
            salarie.setCountry(dto.getCountry());
            salarie.setCity(dto.getCity());
            salarie.setZip(dto.getZip());
            salarie.setAddress(dto.getAddress());
            salarie.setProfession(dto.getProfession());
            salarie.setExp(dto.getExp());
            salarie.setCompanyName(dto.getCompanyName());
            salarie.setStatus(AccountStatus.PENDING);
            salarie.setPassword(passwordEncoder.encode(dto.getPassword()));

            // Save profile picture if exists
            if (dto.getProfilePicFile() != null && !dto.getProfilePicFile().isEmpty()) {
                String profileName = UUID.randomUUID() + "_" + dto.getProfilePicFile().getOriginalFilename();
                Path profilePath = Paths.get("/home/imed/Documents/stage/ijeny-imit/uploads/profile-pictures");
                Files.createDirectories(profilePath);
                dto.getProfilePicFile().transferTo(profilePath.resolve(profileName).toFile());
                salarie.setProfilePic(profileName);
            }

            // Save resume if exists
            if (dto.getResume() != null && !dto.getResume().isEmpty()) {
                String resumeName = UUID.randomUUID() + "_" + dto.getResume().getOriginalFilename();
                Path resumePath = Paths.get("/home/imed/Documents/stage/ijeny-imit/uploads/resumes");
                Files.createDirectories(resumePath);
                dto.getResume().transferTo(resumePath.resolve(resumeName).toFile());
                salarie.setResumePath(resumeName);
            }

            // Assign "SALARIE" role
            Role role = roleRepository.findByName("CONSULTANT")
                    .orElseGet(() -> roleRepository.save(new Role("CONSULTANT")));
            salarie.getRoles().add(role);

            // Save to DB
            salarieRepository.save(salarie);

            System.out.println("✅ Salarie saved successfully");
            return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                    "message", "Salarie registered successfully. Waiting for admin approval.",
                    "salarie", salarie
            ));

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "message", "Unexpected error",
                    "error", e.getMessage()
            ));
        }
    }




    @Override
    public List<SalarieDTO> getAllSalaries() {
        return salarieRepository.findAll()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public SalarieDTO getSalarieById(Long id) {
        return salarieRepository.findById(id)
                .map(this::mapToDTO)
                .orElseThrow(() -> new RuntimeException("Salarie not found"));
    }

    @Override
    public SalarieDTO approveSalarie(Long id) {
        Salarie salarie = salarieRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Salarie not found"));

        salarie.setStatus(AccountStatus.APPROVED);
        salarieRepository.save(salarie);

        return mapToDTO(salarie);
    }


    @Override
    public SalarieDTO rejectSalarie(Long id) {
        Salarie salarie = salarieRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Salarie not found"));

        salarie.setStatus(AccountStatus.REJECTED);
        salarieRepository.save(salarie);

        return mapToDTO(salarie);
    }


    @Override
    public SalarieDTO updateSalarie(Long id, SalarieDTO dto) {
        Salarie salarie = salarieRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Salarie not found"));
        mapToEntity(dto);
        return mapToDTO(salarieRepository.save(salarie));
    }

    @Override
    public void deleteSalarie(Long id) {
        salarieRepository.deleteById(id);
    }

    /*public List<SalarieDTO> getUnassignedConsultants() {
        List<Salarie> unassigned = salarieRepository.findByAssignedFalse();
        return unassigned.stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }*/

    /*public List<SalarieDTO> getUnassignedConsultants(String profession) {
        List<Salarie> unassigned;
        if (profession == null || profession.isEmpty()) {
            unassigned = salarieRepository.findByAssignedFalse();
        } else {
            unassigned = salarieRepository.findByAssignedFalseAndProfession(profession);
        }
        return unassigned.stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }*/


}
