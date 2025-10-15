package com.aledhemtek.model;

import com.aledhemtek.dto.RateDto;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Rate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double price;
    private LocalDate startDate;
    private LocalDate endDate;

    @ManyToOne
    @JoinColumn(name = "task_id")
    private Task task;

    public RateDto getRateDto() {
        RateDto dto = new RateDto();
        dto.setId(id);
        dto.setPrice(price);
        dto.setStartDate(startDate);
        dto.setEndDate(endDate);
        return dto;
    }
}
