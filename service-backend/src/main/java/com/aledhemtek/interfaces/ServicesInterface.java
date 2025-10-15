package com.aledhemtek.interfaces;

import com.aledhemtek.dto.ServiceDto;
import com.aledhemtek.model.Service;
import org.springframework.data.repository.query.Param;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface ServicesInterface {
    ServiceDto getService(@Param("id") Long id);
    List<ServiceDto> getAllServices();
    List<ServiceDto> getAllServicesWithTasks();

    // Méthodes CRUD complètes
    ServiceDto createService(ServiceDto serviceDto, MultipartFile file);
    ServiceDto updateService(Long serviceId, ServiceDto serviceDto);
    ServiceDto updateServiceImage(Long serviceId, MultipartFile file);
    void deleteService(Long serviceId);
    List<ServiceDto> getServicesByCategoryId(Long categoryId);
}
