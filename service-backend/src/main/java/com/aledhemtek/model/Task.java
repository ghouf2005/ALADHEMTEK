package com.aledhemtek.model;

import com.aledhemtek.dto.RateDto;
import com.aledhemtek.dto.TaskDto;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.stream.Collectors;
@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private Integer duration;
    private String description;
    private String imageName;

    @ManyToOne
    @JoinColumn(name = "service_id")
    private Service service;

    @OneToMany(cascade = CascadeType.ALL)
    @JoinColumn(name = "task_id")
    private List<Rate> rates;

    @OneToMany(mappedBy = "task", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference
    private List<Material> materials;

    public TaskDto getTaskDto() {
        TaskDto taskDto = new TaskDto();
        taskDto.setId(id);
        taskDto.setName(name);
        taskDto.setDescription(description);
        taskDto.setDuration(duration);
        taskDto.setImageName(imageName);

        taskDto.setServiceId(service != null ? service.getId() : null);

        if (rates != null) {
            List<RateDto> rateDtos = rates.stream()
                    .map(Rate::getRateDto)
                    .collect(Collectors.toList());
            taskDto.setRates(rateDtos);

            // Set the current price (where endDate is null)
            double currentPrice = rates.stream()
                    .filter(rate -> rate.getEndDate() == null)
                    .map(Rate::getPrice)
                    .findFirst()
                    .orElse(0.0);
            taskDto.setPrice(currentPrice);
        } else {
            taskDto.setPrice(0.0);
        }

        if (materials != null) {
            taskDto.setMaterials(materials.stream()
                    .map(Material::getMaterialDto)
                    .collect(Collectors.toList()));
        }

        return taskDto;
    }
}