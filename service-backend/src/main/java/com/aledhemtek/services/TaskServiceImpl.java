package com.aledhemtek.services;

import com.aledhemtek.dto.TaskDto;
import com.aledhemtek.interfaces.TaskService;
import com.aledhemtek.interfaces.StorageService;
import com.aledhemtek.model.Material;
import com.aledhemtek.model.Rate;
import com.aledhemtek.model.Service;
import com.aledhemtek.model.Task;
import com.aledhemtek.repositories.ServicesRepository;
import com.aledhemtek.repositories.TaskRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@org.springframework.stereotype.Service
public class TaskServiceImpl implements TaskService {

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private ServicesRepository serviceRepository;

    @Autowired
    private StorageService storageService;

    @Override
    public TaskDto createTask(TaskDto taskDto, MultipartFile file) {
        try {
            Service serviceModel = serviceRepository.findById(taskDto.getServiceId())
                    .orElseThrow(() -> new RuntimeException("Service not found with id: " + taskDto.getServiceId()));

            String imageName = null;
            if (file != null && !file.isEmpty()) {
                imageName = storageService.store(file, "tasks");
            }

            Task task = new Task();
            task.setName(taskDto.getName());
            task.setDescription(taskDto.getDescription());
            task.setDuration(taskDto.getDuration());
            task.setImageName(imageName);
            task.setService(serviceModel);

            if (taskDto.getRates() != null && !taskDto.getRates().isEmpty()) {
                List<Rate> rates = taskDto.getRates().stream().map(rateDto -> {
                    Rate rate = new Rate();
                    rate.setPrice(rateDto.getPrice());
                    rate.setStartDate(rateDto.getStartDate());
                    rate.setEndDate(rateDto.getEndDate());
                    rate.setTask(task);
                    return rate;
                }).collect(Collectors.toList());
                task.setRates(rates);
            }

            if (taskDto.getMaterials() != null && !taskDto.getMaterials().isEmpty()) {
                List<Material> materials = taskDto.getMaterials().stream().map(materialDto -> {
                    Material material = new Material();
                    material.setName(materialDto.getName());
                    material.setQuantity(materialDto.getQuantity());
                    material.setTask(task);
                    return material;
                }).collect(Collectors.toList());
                task.setMaterials(materials);
            }

            Task savedTask = taskRepository.save(task);
            return savedTask.getTaskDto();
        } catch (Exception e) {
            throw new RuntimeException("Failed to create task: " + e.getMessage(), e);
        }
    }

    @Override
    public List<TaskDto> getAllTasks() {
        return taskRepository.findAll()
                .stream()
                .map(Task::getTaskDto)
                .collect(Collectors.toList());
    }

    @Override
    public TaskDto getTaskById(Long taskId) {
        Optional<Task> task = taskRepository.findById(taskId);
        return task.map(Task::getTaskDto).orElse(null);
    }

    @Override
    public TaskDto updateTask(Long taskId, TaskDto taskDto) {
        Optional<Task> optionalTask = taskRepository.findById(taskId);
        if (optionalTask.isPresent()) {
            Task task = optionalTask.get();
            task.setName(taskDto.getName());
            task.setDescription(taskDto.getDescription());
            task.setDuration(taskDto.getDuration());

            if (taskDto.getServiceId() != null) {
                Service service = serviceRepository.findById(taskDto.getServiceId())
                        .orElseThrow(() -> new RuntimeException("Service not found"));
                task.setService(service);
            }

            Task updatedTask = taskRepository.save(task);
            return updatedTask.getTaskDto();
        }
        return null;
    }

    @Override
    public TaskDto updateTaskImage(Long taskId, MultipartFile file) {
        Optional<Task> optionalTask = taskRepository.findById(taskId);
        if (optionalTask.isPresent()) {
            Task task = optionalTask.get();
            String imageName = storageService.store(file, "tasks");
            task.setImageName(imageName);
            Task updatedTask = taskRepository.save(task);
            return updatedTask.getTaskDto();
        }
        return null;
    }

    @Override
    public void deleteTask(Long taskId) {
        if (!taskRepository.existsById(taskId)) {
            throw new RuntimeException("Task not found with id: " + taskId);
        }
        taskRepository.deleteById(taskId);
    }

    @Override
    public List<TaskDto> getTasksByServiceId(Long serviceId) {
        return taskRepository.findAll()
                .stream()
                .filter(task -> task.getService().getId().equals(serviceId))
                .map(Task::getTaskDto)
                .collect(Collectors.toList());
    }
}
