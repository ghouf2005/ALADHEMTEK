package com.aledhemtek.controllers;

import com.aledhemtek.dto.ServiceDto;

import com.aledhemtek.interfaces.ServicesInterface;

import com.aledhemtek.services.ServicesImpl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.List;

@RestController
@RequestMapping("/api/services")
public class ServiceController {

    private final ServicesImpl services;
    private final ServicesInterface serviceInterface;

    public ServiceController(ServicesImpl services, ServicesInterface serviceInterface) {
        this.services = services;
        this.serviceInterface = serviceInterface;
    }


    @GetMapping
    public List<ServiceDto> getAllServices() {
        return serviceInterface.getAllServicesWithTasks();

    }

    @GetMapping("/get-all")
    public ResponseEntity<List<ServiceDto>> getAllServiceNames() {
        System.out.println("[DEBUG] /get-all endpoint called");
        List<ServiceDto> serviceNames = services.getAllServices();
        serviceNames.forEach(dto -> System.out.println("[DEBUG] Service name: " + dto.getName()));
        return ResponseEntity.ok(serviceNames);
    }

    @PostMapping("/create")
    public ResponseEntity<ServiceDto> createService(
            @RequestParam("serviceDto") String serviceDtoJson,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        try {
            ObjectMapper objectMapper = new ObjectMapper();
            ServiceDto serviceDto = objectMapper.readValue(serviceDtoJson, ServiceDto.class);
            ServiceDto createdService = services.createService(serviceDto, file);
            return ResponseEntity.ok(createdService);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
}

