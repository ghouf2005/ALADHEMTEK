package com.aledhemtek.services;

import com.aledhemtek.dto.RateDto;
import com.aledhemtek.interfaces.RateService;
import com.aledhemtek.model.Rate;
import com.aledhemtek.model.Task;
import com.aledhemtek.repositories.RateRepository;
import com.aledhemtek.repositories.TaskRepository;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@org.springframework.stereotype.Service
public class RateServiceImpl implements RateService {

    @Autowired
    private RateRepository rateRepository;

    @Autowired
    private TaskRepository taskRepository;

    @Override
    public RateDto addRateToTask(Long taskId, RateDto rateDto) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found with id: " + taskId));

        // Si c'est un nouveau tarif actuel (endDate = null), 
        // on doit fermer l'ancien tarif actuel en lui donnant une endDate
        if (rateDto.getEndDate() == null) {
            List<Rate> currentRates = rateRepository.findByTaskAndEndDateIsNull(task);
            for (Rate currentRate : currentRates) {
                currentRate.setEndDate(LocalDate.now().minusDays(1));
                rateRepository.save(currentRate);
            }
        }

        Rate rate = new Rate();
        rate.setPrice(rateDto.getPrice());
        rate.setStartDate(rateDto.getStartDate() != null ? rateDto.getStartDate() : LocalDate.now());
        rate.setEndDate(rateDto.getEndDate());
        rate.setTask(task);

        Rate savedRate = rateRepository.save(rate);
        return savedRate.getRateDto();
    }

    @Override
    public RateDto updateRate(Long rateId, RateDto rateDto) {
        Optional<Rate> optionalRate = rateRepository.findById(rateId);
        if (optionalRate.isPresent()) {
            Rate rate = optionalRate.get();
            rate.setPrice(rateDto.getPrice());
            rate.setStartDate(rateDto.getStartDate());
            rate.setEndDate(rateDto.getEndDate());

            Rate updatedRate = rateRepository.save(rate);
            return updatedRate.getRateDto();
        }
        return null;
    }

    @Override
    public void deleteRate(Long rateId) {
        if (!rateRepository.existsById(rateId)) {
            throw new RuntimeException("Rate not found with id: " + rateId);
        }
        rateRepository.deleteById(rateId);
    }

    @Override
    public RateDto getCurrentRateForTask(Long taskId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found with id: " + taskId));

        Optional<Rate> currentRate = rateRepository.findByTaskAndEndDateIsNull(task)
                .stream()
                .findFirst();

        return currentRate.map(Rate::getRateDto).orElse(null);
    }

    @Override
    public List<RateDto> getRateHistoryForTask(Long taskId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found with id: " + taskId));

        return rateRepository.findByTaskOrderByStartDateDesc(task)
                .stream()
                .map(Rate::getRateDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<RateDto> getAllRates() {
        return rateRepository.findAll()
                .stream()
                .map(Rate::getRateDto)
                .collect(Collectors.toList());
    }

    @Override
    public RateDto getRateById(Long rateId) {
        Optional<Rate> rate = rateRepository.findById(rateId);
        return rate.map(Rate::getRateDto).orElse(null);
    }
}
