package com.aledhemtek.dto;



import com.aledhemtek.enums.ReservationStatus;
import com.aledhemtek.model.Task;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Date;
import java.util.List;


@Data
public class ReservationDTO {
    private Long id;
    private Long clientId;
    private List<Long> taskIds;
    private List<TaskDto> tasks;
    private LocalDateTime reservationDate;
    private String address;
    private String note;
    private LocalDate startday;
    private String startTime;
    private SalarieDTO salarie;
    private double totalPrice;
    private ReservationStatus status = ReservationStatus.PENDING;
}
