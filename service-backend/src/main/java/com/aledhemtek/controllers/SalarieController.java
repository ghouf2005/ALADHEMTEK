package com.aledhemtek.controllers;

import com.aledhemtek.dto.ReservationDTO;
import com.aledhemtek.model.Reservation;
import com.aledhemtek.model.Salarie;
import com.aledhemtek.repositories.SalarieRepository;
import com.aledhemtek.services.ReservationService;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.aledhemtek.dto.SalarieDTO;
import com.aledhemtek.enums.AccountStatus;
import com.aledhemtek.services.SalarieServiceImpl;

import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/salaries")
public class SalarieController {
    private final SalarieServiceImpl salarieService;
    private final SalarieRepository salarieRepository;
    private final ReservationService  reservationService;
    public SalarieController(SalarieServiceImpl salarieService, SalarieRepository salarieRepository, ReservationService reservationService) {
        this.salarieService = salarieService;
        this.salarieRepository = salarieRepository;
        this.reservationService = reservationService;
    }

    @GetMapping("get-all")
    public ResponseEntity<List<SalarieDTO>> getAll() {
        return ResponseEntity.ok(salarieService.getAllSalaries());
    }

    @GetMapping("get-salarie/{id}")
    public ResponseEntity<SalarieDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(salarieService.getSalarieById(id));
    }

    // Approve
    @PutMapping("/approve/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SalarieDTO> approveSalarie(@PathVariable Long id) {
        SalarieDTO approved = salarieService.approveSalarie(id);
        return ResponseEntity.ok(approved);
    }


    // Reject
    @PutMapping("/reject/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SalarieDTO> rejectSalarie(@PathVariable Long id) {
        SalarieDTO rejected = salarieService.rejectSalarie(id);
        return ResponseEntity.ok(rejected);
    }

    @PutMapping("update/{id}")
    public ResponseEntity<SalarieDTO> update(@PathVariable Long id, @RequestBody SalarieDTO dto) {
        return ResponseEntity.ok(salarieService.updateSalarie(id, dto));
    }

    @DeleteMapping("delete/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        salarieService.deleteSalarie(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/uploads/resumes/{filename:.+}")
    public ResponseEntity<Resource> getResume(@PathVariable String filename) {
        try {
            Path file = Paths.get("uploads/resumes").resolve(filename).normalize();
            Resource resource = new UrlResource(file.toUri());

            if (resource.exists() && resource.isReadable()) {
                // Detect MIME type based on file extension or probe content
                String contentType = null;
                try {
                    contentType = Files.probeContentType(file);
                } catch (Exception e) {
                    // fallback to default if detection fails
                    contentType = "application/octet-stream";
                }

                // Fallback for common document types if probeContentType returns null
                if (contentType == null) {
                    if (filename.endsWith(".pdf")) {
                        contentType = "application/pdf";
                    } else if (filename.endsWith(".txt")) {
                        contentType = "text/plain";
                    } else if (filename.endsWith(".doc")) {
                        contentType = "application/msword";
                    } else if (filename.endsWith(".docx")) {
                        contentType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
                    } else {
                        contentType = "application/octet-stream";
                    }
                }

                return ResponseEntity.ok()
                        .contentType(MediaType.parseMediaType(contentType))
                        .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + filename + "\"")
                        .body(resource);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (MalformedURLException e) {
            return ResponseEntity.badRequest().build();
        }
    }


    /*@PostMapping("/create-salarie")
    //@PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createSalarie(@Valid @RequestBody Salarie salarie) {
        return salarieService.createSalarie(salarie);
    }*/
    @PostMapping("/create-salarie")
    public ResponseEntity<?> createSalarie(
            @RequestParam("firstName") String firstName,
            @RequestParam("lastName") String lastName,
            @RequestParam("email") String email,
            @RequestParam("password") String password,
            @RequestParam(value = "phone", required = false) String phone,
            @RequestParam(value = "dob", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) Date dob,
            @RequestParam(value = "country", required = false) String country,
            @RequestParam(value = "city", required = false) String city,
            @RequestParam(value = "zip", required = false) String zip,
            @RequestParam(value = "address", required = false) String address,
            @RequestParam(value = "profession", required = false) String profession,
            @RequestParam(value = "exp", required = false) String exp,
            @RequestParam(value = "companyName", required = false) String companyName,
            @RequestParam(value = "profilePic", required = false) MultipartFile profilePic,
            @RequestParam(value = "resume", required = false) MultipartFile resume
    ) {
        try {
            SalarieDTO dto = new SalarieDTO();
            dto.setFirstName(firstName);
            dto.setLastName(lastName);
            dto.setEmail(email);
            dto.setPassword(password);
            dto.setPhone(phone != null ? Integer.parseInt(phone) : null);
            dto.setDob(dob);
            dto.setCountry(country);
            dto.setCity(city);
            dto.setZip(zip != null ? Integer.parseInt(zip) : null);
            dto.setAddress(address);
            dto.setProfession(profession);
            dto.setExp(exp != null ? Integer.parseInt(exp) : null);
            dto.setCompanyName(companyName);
            dto.setProfilePicFile(profilePic);
            dto.setResume(resume);
            dto.setStatus(AccountStatus.PENDING);

            return salarieService.createSalarie(dto);

        } catch (NumberFormatException ex) {
            return ResponseEntity.badRequest().body(Map.of(
                    "message", "Invalid number format in phone/zip/experience",
                    "error", ex.getMessage()
            ));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "message", "Unexpected error",
                    "error", e.getMessage()
            ));
        }
    }
    //@PreAuthorize("hasRole('ADMIN')")
    //@GetMapping("/free")
    /*public ResponseEntity<List<SalarieDTO>> getFreeConsultants() {
        List<SalarieDTO> freeConsultants = salarieService.getUnassignedConsultants();
        return ResponseEntity.ok(freeConsultants);
    }*/

    /*public ResponseEntity<List<SalarieDTO>> getFreeConsultants(@RequestParam(required = false) String profession) {
        List<SalarieDTO> freeConsultants = salarieService.getUnassignedConsultants(profession);
        return ResponseEntity.ok(freeConsultants);
    }*/

    @GetMapping("/my-assignments")
    public ResponseEntity<List<ReservationDTO>> getMyAssignedReservations() {
        List<ReservationDTO> reservations = reservationService.getCurrentSalarieReservations();
        return ResponseEntity.ok(reservations);
    }


}
