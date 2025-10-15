package com.aledhemtek.controllers;

import com.aledhemtek.dto.TaskDto;
import com.aledhemtek.interfaces.TaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    @Autowired
    private TaskService taskService;

    @PostMapping(value = "/create", consumes = "multipart/form-data")
    public ResponseEntity<TaskDto> createTask(
            @RequestParam("taskDto") String taskDtoJson,
            @RequestParam(value = "image", required = false) MultipartFile file) {
        try {
            ObjectMapper objectMapper = new ObjectMapper();
            objectMapper.registerModule(new com.fasterxml.jackson.datatype.jsr310.JavaTimeModule());
            objectMapper.disable(com.fasterxml.jackson.databind.SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
            TaskDto taskDto = objectMapper.readValue(taskDtoJson, TaskDto.class);
            
            TaskDto createdTask = taskService.createTask(taskDto, file);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdTask);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping
    public ResponseEntity<List<TaskDto>> getAllTasks() {
        List<TaskDto> tasks = taskService.getAllTasks();
        return ResponseEntity.ok(tasks);
    }

    @GetMapping("/{taskId}")
    public ResponseEntity<TaskDto> getTaskById(@PathVariable Long taskId) {
        TaskDto task = taskService.getTaskById(taskId);
        if (task != null) {
            return ResponseEntity.ok(task);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @PutMapping("/{taskId}")
    public ResponseEntity<TaskDto> updateTask(@PathVariable Long taskId, @RequestBody TaskDto taskDto) {
        TaskDto updatedTask = taskService.updateTask(taskId, taskDto);
        if (updatedTask != null) {
            return ResponseEntity.ok(updatedTask);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @PutMapping("/{taskId}/image")
    public ResponseEntity<TaskDto> updateTaskImage(@PathVariable Long taskId, @RequestPart("image") MultipartFile file) {
        TaskDto updatedTask = taskService.updateTaskImage(taskId, file);
        if (updatedTask != null) {
            return ResponseEntity.ok(updatedTask);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{taskId}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long taskId) {
        taskService.deleteTask(taskId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/service/{serviceId}")
    public ResponseEntity<List<TaskDto>> getTasksByServiceId(@PathVariable Long serviceId) {
        List<TaskDto> tasks = taskService.getTasksByServiceId(serviceId);
        return ResponseEntity.ok(tasks);
    }

    // Endpoint pour servir les images des tâches
    @GetMapping("/uploads/{filename:.+}")
    public ResponseEntity<Resource> getTaskImage(@PathVariable String filename) {
        try {
            // Debug: tester différents chemins
            Path file1 = Paths.get("./uploads/tasks").resolve(filename).normalize();
            Path file2 = Paths.get("uploads/tasks").resolve(filename).normalize();
            Path file3 = Paths.get("service-backend/uploads/tasks").resolve(filename).normalize();
            
            System.out.println("Recherche du fichier: " + filename);
            System.out.println("Chemin 1 (./uploads/tasks): " + file1.toAbsolutePath() + " - Existe: " + Files.exists(file1));
            System.out.println("Chemin 2 (uploads/tasks): " + file2.toAbsolutePath() + " - Existe: " + Files.exists(file2));
            System.out.println("Chemin 3 (service-backend/uploads/tasks): " + file3.toAbsolutePath() + " - Existe: " + Files.exists(file3));
            
            // Essayer les différents chemins
            Path file = null;
            if (Files.exists(file1)) {
                file = file1;
            } else if (Files.exists(file2)) {
                file = file2;
            } else if (Files.exists(file3)) {
                file = file3;
            } else {
                System.out.println("Aucun fichier trouvé avec les chemins testés");
                return ResponseEntity.notFound().build();
            }
            
            Resource resource = new UrlResource(file.toUri());

            if (resource.exists() && resource.isReadable()) {
                String contentType = "image/jpeg"; // Par défaut
                try {
                    contentType = Files.probeContentType(file);
                    if (contentType == null) {
                        contentType = "image/jpeg";
                    }
                } catch (IOException e) {
                    // Utiliser le type par défaut
                }

                return ResponseEntity.ok()
                        .contentType(MediaType.parseMediaType(contentType))
                        .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + filename + "\"")
                        .body(resource);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (MalformedURLException e) {
            return ResponseEntity.badRequest().build();
        }
    }
}
