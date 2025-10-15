
package com.aledhemtek.services;

import com.aledhemtek.dto.RateDto;
import com.aledhemtek.dto.ReservationDTO;

import com.aledhemtek.dto.TaskDto;
import com.aledhemtek.enums.ReservationStatus;
import com.aledhemtek.interfaces.RateService;
import com.aledhemtek.interfaces.ReservationInterface;
import com.aledhemtek.model.Client;
import com.aledhemtek.model.Reservation;
import com.aledhemtek.model.Task;
import com.aledhemtek.repositories.*;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.aledhemtek.model.Salarie;
import com.aledhemtek.repositories.ClientRepository;
import com.aledhemtek.repositories.ReservationRepository;
import com.aledhemtek.repositories.SalarieRepository;


import java.util.List;
import java.util.stream.Collectors;


@Service

public class ReservationService implements ReservationInterface {

    private final ReservationRepository reservationRepository;
    private final ClientRepository clientRepository;

    private final TaskRepository taskRepository;

    private final SalarieRepository salarieRepository;
    private final RateService rateService;

    public ReservationService(ReservationRepository reservationRepository, ClientRepository clientRepository, TaskRepository taskRepository, SalarieRepository salarieRepository, RateService rateService) {
        this.reservationRepository = reservationRepository;
        this.clientRepository = clientRepository;
        this.taskRepository = taskRepository;
        this.salarieRepository = salarieRepository;
        this.rateService = rateService;
    }



    /* private Client getCurrentAuthenticatedClient() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName(); // Email = username
        return clientRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("Client not found with email: " + email));
    }*/

    public ReservationDTO mapToDTO(Reservation r) {
        ReservationDTO dto = new ReservationDTO();
        dto.setId(r.getId());
        dto.setClientId(r.getClient().getId());
        dto.setReservationDate(r.getReservationDate());
        dto.setAddress(r.getAddress());
        dto.setNote(r.getNote());
        dto.setStartday(r.getStartday());
        dto.setStartTime(r.getStartTime());
        dto.setStatus(r.getStatus());


        List<Task> tasks = r.getTasks();
        dto.setTaskIds(tasks.stream().map(Task::getId).collect(Collectors.toList()));

        List<TaskDto> taskDTOs = tasks.stream()
                .map(Task::getTaskDto)
                .collect(Collectors.toList());
        dto.setTasks(taskDTOs);

        // Calculate total price
        double totalPrice = 0.0;
        for (TaskDto taskDto : taskDTOs) {
            RateDto currentRate = rateService.getCurrentRateForTask(taskDto.getId());
            if (currentRate != null && currentRate.getPrice() != 0.0) {
                totalPrice =totalPrice+ currentRate.getPrice();
                taskDto.setPrice(currentRate.getPrice());
            } else {
                taskDto.setPrice(0.0);
            }
        }

        dto.setTotalPrice(totalPrice);


        return dto;
    }



    /*public ReservationDTO mapToDTO(Reservation reservation) {
        ReservationDTO dto = new ReservationDTO();
        dto.setId(reservation.getId());
        dto.setDate(reservation.getDate());
        dto.setNotes(reservation.getAdditionalNotes());
        dto.setClientName(reservation.getClient().getFirstName());
        dto.setClientEmail(reservation.getClient().getEmail());
        dto.setAssigned(reservation.isAssigned());

        if (reservation.getServiceModel() != null) {
            dto.setServiceId(reservation.getServiceModel().getId());
            dto.setServiceType(reservation.getServiceModel().getName());
        }

        if (reservation.isAssigned() && reservation.getSalarie() != null) {
            dto.setAssignedConsultantFirstName(reservation.getSalarie().getFirstName());
            dto.setAssignedConsultantLastName(reservation.getSalarie().getLastName());
        }

        return dto;
    }
/*
    private ReservationDTO mapToDTO(Reservation reservation) {
        ReservationDTO dto = new ReservationDTO();
        dto.setId(reservation.getId());
        dto.setDate(reservation.getDate());

        // Notes with default
        dto.setAdditionalNotes(reservation.getNotes() != null ? reservation.getNotes() : "No notes provided");

        // Client info
        if (reservation.getClient() != null) {
            String firstName = reservation.getClient().getFirstName() != null ? reservation.getClient().getFirstName() : "";
            String lastName = reservation.getClient().getLastName() != null ? reservation.getClient().getLastName() : "";
            dto.setClientName((firstName + " " + lastName).trim());
            dto.setClientEmail(reservation.getClient().getEmail() != null ? reservation.getClient().getEmail() : "No email");
            dto.setClientPhone(reservation.getClient().getPhone() != null ? reservation.getClient().getPhone() : null);
            dto.setClientAddress(reservation.getClient().getAddress() != null ? reservation.getClient().getAddress() : "No address");
        }

        // Service info
        if (reservation.getService() != null) {
            dto.setServiceId(reservation.getService().getId());
            dto.setServiceName(reservation.getService().getName() != null ? reservation.getService().getName() : "Unnamed Service");
            dto.setServiceType(reservation.getService().getName() != null ? reservation.getService().getName(): "Unknown type");
        } else {
            dto.setServiceType("Unknown type");
        }

        // Assigned consultant info
        dto.setAssigned(reservation.getSalarie() != null);
        if (reservation.getSalarie() != null) {
            String firstName = reservation.getSalarie().getFirstName() != null ? reservation.getSalarie().getFirstName() : "";
            String lastName = reservation.getSalarie().getLastName() != null ? reservation.getSalarie().getLastName() : "";
            dto.setSalarieName((firstName + " " + lastName).trim());
            dto.setAssignedConsultantFirstName(firstName);
            dto.setAssignedConsultantLastName(lastName);
        }

        return dto;
    }
*/

    private void updateReservationFromDTO(Reservation r, ReservationDTO dto) {
        r.setReservationDate(dto.getReservationDate());
        r.setAddress(dto.getAddress());
        r.setNote(dto.getNote());
        r.setStartday(dto.getStartday());
        r.setStartTime(dto.getStartTime());
        if (dto.getTaskIds() != null && !dto.getTaskIds().isEmpty()) {
            List<Task> tasks = taskRepository.findAllById(dto.getTaskIds());
            r.setTasks(tasks);
        }
    }



    // Helper to get current authenticated client
    private Client getCurrentAuthenticatedClient() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new RuntimeException("User is not authenticated");
        }

        String email = authentication.getName(); // should be email
        System.out.println("Authenticated user email: " + email);

        return clientRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("Client not found: " + email));
    }

    private Salarie getCurrentAuthenticatedSalarie() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new RuntimeException("User is not authenticated");
        }

        String email = authentication.getName(); // assuming email is the principal
        System.out.println("Authenticated Salarie email: " + email);

        return salarieRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("Salarie not found: " + email));

    }

    @Override
    public List<ReservationDTO> getMyReservations() {
        Client client = getCurrentAuthenticatedClient();

        return reservationRepository.findByClientId(client.getId())
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    public List<ReservationDTO> getAllReservations() {

        return reservationRepository.findAll()
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    public ReservationDTO getReservationById(Long id) {

        return reservationRepository.findById(id)
                .map(this::mapToDTO)
                .orElseThrow(() -> new EntityNotFoundException("Reservation not found"));

    }

    @Override
    public ReservationDTO createReservation(ReservationDTO dto) {

        Client client = getCurrentAuthenticatedClient();

        List<Task> tasks = taskRepository.findAllById(dto.getTaskIds());
        if (tasks.size() != dto.getTaskIds().size()) {
            throw new RuntimeException("One or more tasks not found");
        }

        Reservation r = new Reservation();
        r.setClient(client);
        r.setTasks(tasks);
        r.setReservationDate(dto.getReservationDate());
        r.setAddress(dto.getAddress());
        r.setNote(dto.getNote());
        r.setStartday(dto.getStartday());
        r.setStartTime(dto.getStartTime());
        r.setStatus(ReservationStatus.PENDING); // Always pending by default

        return mapToDTO(reservationRepository.save(r));
    }

    @Override
    public ReservationDTO updateReservation(Long id, ReservationDTO dto) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Reservation not found"));


        if (!reservation.getClient().getId().equals(getCurrentAuthenticatedClient().getId())) {
            throw new RuntimeException("You cannot edit someone else's reservation");
        }

        if (reservation.getStatus() != ReservationStatus.PENDING) {
            throw new RuntimeException("Only pending reservations can be edited");
        }

        updateReservationFromDTO(reservation, dto);

        return mapToDTO(reservationRepository.save(reservation));

    }

    @Override
    public void deleteReservation(Long id) {

        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Reservation not found"));

        if (!reservation.getClient().getId().equals(getCurrentAuthenticatedClient().getId())) {
            throw new RuntimeException("You cannot delete someone else's reservation");
        }

        if (reservation.getStatus() != ReservationStatus.PENDING) {
            throw new RuntimeException("Only pending reservations can be cancelled");
        }

        reservation.setStatus(ReservationStatus.Cancelled);
        reservationRepository.save(reservation);
    }


    /*@Override
    public ReservationDTO assignConsultantToReservation(Long reservationId, Long salarieId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new EntityNotFoundException("Reservation not found"));

        if (reservation.isAssigned()) {
            throw new IllegalStateException("Reservation already assigned");
        }

        Salarie salarie = salarieRepository.findById(salarieId)
                .orElseThrow(() -> new EntityNotFoundException("Consultant not found"));

        // Check profession matches category
        String categoryName = reservation.getCategory().getName();
        if (!salarie.getProfession().equalsIgnoreCase(categoryName)) {
            throw new IllegalArgumentException("Consultant profession doesn't match reservation category");
        }

        // Check if consultant is already booked
        boolean isBusy = reservationRepository.existsBySalarieAndDate(salarie, reservation.getDate());
        if (isBusy) {
            throw new IllegalStateException("Consultant is already booked for this date");
        }

        // Assign consultant
        reservation.setSalarie(salarie);
        reservation.setAssigned(true);
        reservationRepository.save(reservation);

        // Re-fetch with full details (client + serviceModel + consultants)
        Reservation enrichedReservation = reservationRepository.findByIdWithClientServiceAndSalarie(reservationId);

        return mapToDTO(enrichedReservation);
    }*/

    @Override
    public ReservationDTO assignConsultantToReservation(Long reservationId, Long salarieId) {
        // Fetch reservation and check it's unassigned
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new EntityNotFoundException("Reservation not found"));

        /*if (reservation.isAssigned()) {
            throw new IllegalStateException("Reservation already assigned");
        }*/

        // Fetch consultant
        Salarie salarie = salarieRepository.findById(salarieId)
                .orElseThrow(() -> new EntityNotFoundException("Consultant not found"));

        // Check profession matches reservation category (case-insensitive)
       /* String categoryName = reservation.getCategory().getName();
        if (!salarie.getProfession().equalsIgnoreCase(categoryName)) {
            throw new IllegalArgumentException("Consultant profession doesn't match reservation category");
        }
*/
        // Check if consultant is already booked on the reservation date
        boolean isBusy = reservationRepository.existsBySalarieAndStartday(salarie, reservation.getStartday());
        if (isBusy) {
            throw new IllegalStateException("Consultant is already booked for this date");
        }

        // Assign consultant and mark reservation as assigned
        reservation.setSalarie(salarie);
        //reservation.setAssigned(true);
        reservationRepository.save(reservation);
        //set consultant assigned = true here
        // ✅ Set consultant as assigned
        //salarie.setAssigned(true);
        salarieRepository.save(salarie);

        // Re-fetch enriched reservation details (client, service, consultant)
        Reservation enrichedReservation = reservationRepository.findByIdWithClientServiceAndSalarie(reservationId);

        // Map to DTO and return
        return mapToDTO(enrichedReservation);
    }

    public List<ReservationDTO> getCurrentSalarieReservations() {
        Salarie currentSalarie = getCurrentAuthenticatedSalarie();
        List<Reservation> reservations = reservationRepository.findAssignedReservationsBySalarieId(currentSalarie.getId());

        return reservations.stream().map(reservation -> {
            ReservationDTO dto = new ReservationDTO();
            dto.setId(reservation.getId());
           /* dto.setDate(reservation.getDate());
            dto.setNotes(reservation.getNotes());
            dto.setServiceId(reservation.getService().getId());
            dto.setServiceName(reservation.getService().getName());
            dto.setServiceType(reservation.getService().getName());
            dto.setClientName(reservation.getClient().getFirstName() + " " + reservation.getClient().getLastName());
            dto.setClientEmail(reservation.getClient().getEmail());
            dto.setClientPhone(reservation.getClient().getPhone());
            dto.setClientAddress(reservation.getClient().getAddress());
            //dto.setAssigned(reservation.isAssigned());
            if (reservation.getSalarie() != null) {
                dto.setSalarieName(reservation.getSalarie().getFirstName() + " " + reservation.getSalarie().getLastName());
                dto.setAssignedConsultantFirstName(reservation.getSalarie().getFirstName());
                dto.setAssignedConsultantLastName(reservation.getSalarie().getLastName());
            }*/
            return dto;
        }).collect(Collectors.toList());
    }




}
