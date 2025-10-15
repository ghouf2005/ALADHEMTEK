package com.aledhemtek.interfaces;

import com.aledhemtek.dto.TaskDto;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface TaskService {
    
    TaskDto createTask(TaskDto taskDto, MultipartFile file);
    
    List<TaskDto> getAllTasks();
    
    TaskDto getTaskById(Long taskId);
    
    TaskDto updateTask(Long taskId, TaskDto taskDto);
    
    TaskDto updateTaskImage(Long taskId, MultipartFile file);
    
    void deleteTask(Long taskId);
    
    List<TaskDto> getTasksByServiceId(Long serviceId);
}
