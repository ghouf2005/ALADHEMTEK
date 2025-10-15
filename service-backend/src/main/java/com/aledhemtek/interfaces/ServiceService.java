package com.aledhemtek.interfaces;

import com.aledhemtek.dto.ServiceDto;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface ServiceService {
    
    ServiceDto createService(ServiceDto serviceDto, MultipartFile file);
    
    List<ServiceDto> getAllServices();
    
    ServiceDto getServiceById(Long serviceId);
    
    ServiceDto updateService(Long serviceId, ServiceDto serviceDto);
    
    ServiceDto updateServiceImage(Long serviceId, MultipartFile file);
    
    void deleteService(Long serviceId);
    
    List<ServiceDto> getServicesByCategoryId(Long categoryId);
}
