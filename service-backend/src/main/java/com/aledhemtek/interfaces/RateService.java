package com.aledhemtek.interfaces;

import com.aledhemtek.dto.RateDto;

import java.util.List;

public interface RateService {
    
    RateDto addRateToTask(Long taskId, RateDto rateDto);
    
    RateDto updateRate(Long rateId, RateDto rateDto);
    
    void deleteRate(Long rateId);
    
    RateDto getCurrentRateForTask(Long taskId);
    
    List<RateDto> getRateHistoryForTask(Long taskId);
    
    List<RateDto> getAllRates();
    
    RateDto getRateById(Long rateId);
}
