package com.aledhemtek.controllers;

import com.aledhemtek.dto.ReservationDTO;
import com.aledhemtek.model.Client;
import com.aledhemtek.repositories.ClientRepository;
import com.aledhemtek.repositories.ReservationRepository;
import com.aledhemtek.services.ReservationService;
import com.aledhemtek.services.SalarieServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;



@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

    private final ReservationService reservationService;
    private final ClientRepository clientRepository;
    private final ReservationRepository reservationRepository;


    private final SalarieServiceImpl salarieService;

    public ReservationController(ReservationService reservationService, ClientRepository clientRepository, ReservationRepository reservationRepository, SalarieServiceImpl salarieService) {
        this.reservationService = reservationService;
        this.clientRepository = clientRepository;
        this.reservationRepository = reservationRepository;
        this.salarieService = salarieService;
    }

    /*@GetMapping("get-all-mine")
    public ResponseEntity<List<ReservationDTO>> getMyReservations() {
        return ResponseEntity.ok(reservationService.getMyReservations());
    }*/



    @GetMapping("get-all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ReservationDTO>> getAllReservations() {
        return ResponseEntity.ok(reservationService.getAllReservations());
    }

    @GetMapping("get-one/{id}")
    public ResponseEntity<ReservationDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(reservationService.getReservationById(id));
    }

    @PostMapping("create")
    public ResponseEntity<ReservationDTO> create(@RequestBody ReservationDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(reservationService.createReservation(dto));
    }

    @PutMapping("update/{id}")
    public ResponseEntity<ReservationDTO> update(@PathVariable Long id, @RequestBody ReservationDTO dto) {
        return ResponseEntity.ok(reservationService.updateReservation(id, dto));
    }

    @DeleteMapping("delete/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        reservationService.deleteReservation(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<List<ReservationDTO>> getMyReservations(Authentication authentication) {
        String email = authentication.getName();
        Client client = clientRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Client not found"));

        List<com.aledhemtek.model.Reservation> reservations = reservationRepository.findByClient(client);
        List<ReservationDTO> dtos = reservations.stream()
                .map(reservationService::mapToDTO)
                .collect(Collectors.toList());

        return ResponseEntity.ok(dtos);
    }

    @PostMapping("/{reservationId}/assign")
    public ResponseEntity<ReservationDTO> assignConsultant(
            @PathVariable Long reservationId,
            @RequestBody Map<String, Long> requestBody) {

        Long salarieId = requestBody.get("salarieId");

        ReservationDTO updatedReservation = new ReservationDTO();
        // reservationService.assignConsultantToReservation(reservationId, salarieId);
        return ResponseEntity.ok(updatedReservation);
    }


}