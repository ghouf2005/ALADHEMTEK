package com.aledhemtek.model;

import com.aledhemtek.dto.ReservationDTO;
import com.aledhemtek.dto.TaskDto;
import com.aledhemtek.enums.AccountStatus;
import com.aledhemtek.enums.ReservationStatus;
import jakarta.persistence.*;

import java.util.Date;
import java.util.List;

import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDateTime;
import java.util.stream.Collectors;
import java.time.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class Reservation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)

    private Long id;

    private LocalDateTime reservationDate;// date de creation de reservation
    @NotNull
    private LocalDate startday; // date de debut de service
    private String address; // adresse du lieu de service (peut etre != adresse de client)
    private String note; // une petite remarque de la part du client
    private String startTime; // heure de debut de service
    //(end time on peut le calculer pas besoin de l'attribut)
    @Enumerated(EnumType.STRING)
    private ReservationStatus status = ReservationStatus.PENDING;

    @ManyToOne
    @JoinColumn(name = "client_id") // 1 client peut avoir plusieurs reservations
    private Client client;

    @ManyToOne
    @JoinColumn(name = "salarie_id")// de meme
    private Salarie salarie;


    @ManyToMany
    @JoinTable(
            name = "reservation_task",
            joinColumns = @JoinColumn(name = "reservation_id"),
            inverseJoinColumns = @JoinColumn(name = "task_id")
    ) // 1 reservation peut avoir plusieurs tasks et vice versa (table jointure
    private List<Task> tasks;

    @OneToMany(mappedBy = "reservation")
    private List<Review> reviews;

    public ReservationDTO getReservationDto() {
        ReservationDTO dto = new ReservationDTO();
        dto.setId(id);
        dto.setClientId(client.getId());
        dto.setStartday(startday);
        dto.setStartTime(startTime);
        dto.setStatus(status);

        List<TaskDto> taskDTOs = tasks.stream()
                .map(Task::getTaskDto)
                .collect(Collectors.toList());
        dto.setTasks(taskDTOs);

        double totalPrice = taskDTOs.stream()
                .mapToDouble(TaskDto::getPrice)
                .sum();
        dto.setTotalPrice(totalPrice);

        return dto;
    }
}