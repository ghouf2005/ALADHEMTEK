package com.aledhemtek.services;

import com.aledhemtek.dto.MaterialDto;
import com.aledhemtek.interfaces.MaterialService;
import com.aledhemtek.model.Material;
import com.aledhemtek.model.Task;
import com.aledhemtek.repositories.MaterialRepository;
import com.aledhemtek.repositories.TaskRepository;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@org.springframework.stereotype.Service
public class MaterialServiceImpl implements MaterialService {

    @Autowired
    private MaterialRepository materialRepository;

    @Autowired
    private TaskRepository taskRepository;

    @Override
    public MaterialDto addMaterialToTask(Long taskId, MaterialDto materialDto) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found with id: " + taskId));

        Material material = new Material();
        material.setName(materialDto.getName());
        material.setQuantity(materialDto.getQuantity());
        material.setTask(task);

        Material savedMaterial = materialRepository.save(material);
        return savedMaterial.getMaterialDto();
    }

    @Override
    public MaterialDto updateMaterial(Long materialId, MaterialDto materialDto) {
        Optional<Material> optionalMaterial = materialRepository.findById(materialId);
        if (optionalMaterial.isPresent()) {
            Material material = optionalMaterial.get();
            material.setName(materialDto.getName());
            material.setQuantity(materialDto.getQuantity());

            Material updatedMaterial = materialRepository.save(material);
            return updatedMaterial.getMaterialDto();
        }
        return null;
    }

    @Override
    public void deleteMaterial(Long materialId) {
        if (!materialRepository.existsById(materialId)) {
            throw new RuntimeException("Material not found with id: " + materialId);
        }
        materialRepository.deleteById(materialId);
    }

    @Override
    public List<MaterialDto> getMaterialsByTaskId(Long taskId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found with id: " + taskId));

        return materialRepository.findByTask(task)
                .stream()
                .map(Material::getMaterialDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<String> getDistinctMaterialNames() {
        return materialRepository.findDistinctNames();
    }

    @Override
    public MaterialDto getMaterialById(Long materialId) {
        Optional<Material> material = materialRepository.findById(materialId);
        return material.map(Material::getMaterialDto).orElse(null);
    }

    @Override
    public List<MaterialDto> getAllMaterials() {
        return materialRepository.findAll()
                .stream()
                .map(Material::getMaterialDto)
                .collect(Collectors.toList());
    }
}
