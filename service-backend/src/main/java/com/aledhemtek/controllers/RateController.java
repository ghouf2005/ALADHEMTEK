package com.aledhemtek.controllers;

import com.aledhemtek.dto.RateDto;
import com.aledhemtek.interfaces.RateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rates")
public class RateController {

    @Autowired
    private RateService rateService;

    @PostMapping("/task/{taskId}")
    public ResponseEntity<RateDto> addRateToTask(@PathVariable Long taskId, @RequestBody RateDto rateDto) {
        RateDto createdRate = rateService.addRateToTask(taskId, rateDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdRate);
    }

    @GetMapping("/{rateId}")
    public ResponseEntity<RateDto> getRateById(@PathVariable Long rateId) {
        RateDto rate = rateService.getRateById(rateId);
        if (rate != null) {
            return ResponseEntity.ok(rate);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping
    public ResponseEntity<List<RateDto>> getAllRates() {
        List<RateDto> rates = rateService.getAllRates();
        return ResponseEntity.ok(rates);
    }

    @PutMapping("/{rateId}")
    public ResponseEntity<RateDto> updateRate(@PathVariable Long rateId, @RequestBody RateDto rateDto) {
        RateDto updatedRate = rateService.updateRate(rateId, rateDto);
        if (updatedRate != null) {
            return ResponseEntity.ok(updatedRate);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{rateId}")
    public ResponseEntity<Void> deleteRate(@PathVariable Long rateId) {
        rateService.deleteRate(rateId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/task/{taskId}/current")
    public ResponseEntity<RateDto> getCurrentRateForTask(@PathVariable Long taskId) {
        RateDto currentRate = rateService.getCurrentRateForTask(taskId);
        if (currentRate != null) {
            return ResponseEntity.ok(currentRate);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/task/{taskId}/history")
    public ResponseEntity<List<RateDto>> getRateHistoryForTask(@PathVariable Long taskId) {
        List<RateDto> rateHistory = rateService.getRateHistoryForTask(taskId);
        return ResponseEntity.ok(rateHistory);
    }
}
