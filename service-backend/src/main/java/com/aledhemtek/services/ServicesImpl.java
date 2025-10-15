package com.aledhemtek.services;

import com.aledhemtek.dto.ServiceDto;
import com.aledhemtek.dto.TaskDto;
import com.aledhemtek.interfaces.ServicesInterface;
import com.aledhemtek.interfaces.StorageService;
import com.aledhemtek.model.Category;
import com.aledhemtek.model.Rate;
import com.aledhemtek.model.Task;
import com.aledhemtek.repositories.CategoryRepository;
import com.aledhemtek.repositories.ServicesRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ServicesImpl implements ServicesInterface {

    private final ServicesRepository servicesRepository;
    
    @Autowired
    private CategoryRepository categoryRepository;
    
    @Autowired
    private StorageService storageService;

    public ServicesImpl(ServicesRepository servicesRepository) {
        this.servicesRepository = servicesRepository;
    }

    private ServiceDto mapToDto(com.aledhemtek.model.Service service) {
        ServiceDto dto = new ServiceDto();
        dto.setId(service.getId());
        dto.setName(service.getName());
        dto.setDescription(service.getDescription());
        dto.setImg(service.getImg());

        // Map category fields
        if (service.getCategory() != null) {
            dto.setCategoryId(service.getCategory().getId());
            dto.setCategoryName(service.getCategory().getName());
        }

        // Map tasks
        if (service.getTasks() != null) {
            List<TaskDto> taskDtos = service.getTasks().stream()
                    .map(this::mapTaskToDto)
                    .collect(Collectors.toList());
            dto.setTasks(taskDtos);
        }

        return dto;
    }

    private TaskDto mapTaskToDto(Task task) {
        return task.getTaskDto();
    }

    @Override
    public List<ServiceDto> getAllServicesWithTasks() {
        return servicesRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public ServiceDto getService(Long id) {
        Optional<com.aledhemtek.model.Service> service = servicesRepository.findById(id);
        return service.map(this::mapToDto).orElse(null);
    }

    @Override
    public List<ServiceDto> getAllServices() {
        List<com.aledhemtek.model.Service> services = servicesRepository.findAll();
        return services.stream().map(this::mapToDto).collect(Collectors.toList());
    }
    
    @Override
    public ServiceDto createService(ServiceDto serviceDto, MultipartFile file) {
        try {
            Category category = categoryRepository.findById(serviceDto.getCategoryId())
                    .orElseThrow(() -> new RuntimeException("Category not found with id: " + serviceDto.getCategoryId()));

            String imageName = null;
            if (file != null && !file.isEmpty()) {
                imageName = storageService.store(file, "services");
            }

            com.aledhemtek.model.Service service = new com.aledhemtek.model.Service();
            service.setName(serviceDto.getName());
            service.setDescription(serviceDto.getDescription());
            service.setImg(imageName);
            service.setCategory(category);

            com.aledhemtek.model.Service savedService = servicesRepository.save(service);
            return mapToDto(savedService);
        } catch (Exception e) {
            throw new RuntimeException("Failed to create service: " + e.getMessage(), e);
        }
    }
    
    @Override
    public ServiceDto updateService(Long serviceId, ServiceDto serviceDto) {
        Optional<com.aledhemtek.model.Service> optionalService = servicesRepository.findById(serviceId);
        if (optionalService.isPresent()) {
            com.aledhemtek.model.Service service = optionalService.get();
            service.setName(serviceDto.getName());
            service.setDescription(serviceDto.getDescription());

            if (serviceDto.getCategoryId() != null) {
                Category category = categoryRepository.findById(serviceDto.getCategoryId())
                        .orElseThrow(() -> new RuntimeException("Category not found"));
                service.setCategory(category);
            }

            com.aledhemtek.model.Service updatedService = servicesRepository.save(service);
            return mapToDto(updatedService);
        }
        return null;
    }
    
    @Override
    public ServiceDto updateServiceImage(Long serviceId, MultipartFile file) {
        Optional<com.aledhemtek.model.Service> optionalService = servicesRepository.findById(serviceId);
        if (optionalService.isPresent()) {
            com.aledhemtek.model.Service service = optionalService.get();
            String imageName = storageService.store(file, "services");
            service.setImg(imageName);
            com.aledhemtek.model.Service updatedService = servicesRepository.save(service);
            return mapToDto(updatedService);
        }
        return null;
    }
    
    @Override
    public void deleteService(Long serviceId) {
        if (!servicesRepository.existsById(serviceId)) {
            throw new RuntimeException("Service not found with id: " + serviceId);
        }
        servicesRepository.deleteById(serviceId);
    }
    
    @Override
    public List<ServiceDto> getServicesByCategoryId(Long categoryId) {
        return servicesRepository.findAll()
                .stream()
                .filter(service -> service.getCategory().getId().equals(categoryId))
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }
/*
    @Override
    public List<ServiceDto> getAllServicesWithTasks() {
        List<com.aledhemtek.model.Service> services = servicesRepository.findAll();

        return services.stream()
                .map(service -> {
                    ServiceDto dto = new ServiceDto();
                    dto.setId(service.getId());
                    dto.setName(service.getName());
                    dto.setDescription(service.getDescription());
                    dto.setImg(service.getImg());

                    List<TaskDto> taskDtos = service.getTasks().stream()
                            .map(Task::getTaskDto)
                            .collect(Collectors.toList());
                    dto.setTasks(taskDtos);

                    return dto;
                })
                .collect(Collectors.toList());
    }*/


}
