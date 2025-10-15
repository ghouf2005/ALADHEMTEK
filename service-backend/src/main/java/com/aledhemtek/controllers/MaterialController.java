package com.aledhemtek.controllers;

import com.aledhemtek.dto.MaterialDto;
import com.aledhemtek.interfaces.MaterialService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/materials")
public class MaterialController {

    @Autowired
    private MaterialService materialService;

    @PostMapping("/task/{taskId}")
    public ResponseEntity<MaterialDto> addMaterialToTask(@PathVariable Long taskId, @RequestBody MaterialDto materialDto) {
        MaterialDto createdMaterial = materialService.addMaterialToTask(taskId, materialDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdMaterial);
    }

    @GetMapping("/{materialId}")
    public ResponseEntity<MaterialDto> getMaterialById(@PathVariable Long materialId) {
        MaterialDto material = materialService.getMaterialById(materialId);
        if (material != null) {
            return ResponseEntity.ok(material);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping
    public ResponseEntity<List<MaterialDto>> getAllMaterials() {
        List<MaterialDto> materials = materialService.getAllMaterials();
        return ResponseEntity.ok(materials);
    }

    @GetMapping("/task/{taskId}")
    public ResponseEntity<List<MaterialDto>> getMaterialsByTaskId(@PathVariable Long taskId) {
        List<MaterialDto> materials = materialService.getMaterialsByTaskId(taskId);
        return ResponseEntity.ok(materials);
    }

    @PutMapping("/{materialId}")
    public ResponseEntity<MaterialDto> updateMaterial(@PathVariable Long materialId, @RequestBody MaterialDto materialDto) {
        MaterialDto updatedMaterial = materialService.updateMaterial(materialId, materialDto);
        if (updatedMaterial != null) {
            return ResponseEntity.ok(updatedMaterial);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{materialId}")
    public ResponseEntity<Void> deleteMaterial(@PathVariable Long materialId) {
        materialService.deleteMaterial(materialId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/names")
    public ResponseEntity<List<String>> getDistinctMaterialNames() {
        List<String> materialNames = materialService.getDistinctMaterialNames();
        return ResponseEntity.ok(materialNames);
    }
}
