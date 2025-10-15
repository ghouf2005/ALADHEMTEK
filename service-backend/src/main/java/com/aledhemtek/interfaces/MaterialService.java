package com.aledhemtek.interfaces;

import com.aledhemtek.dto.MaterialDto;

import java.util.List;

public interface MaterialService {
    
    MaterialDto addMaterialToTask(Long taskId, MaterialDto materialDto);
    
    MaterialDto updateMaterial(Long materialId, MaterialDto materialDto);
    
    void deleteMaterial(Long materialId);
    
    List<MaterialDto> getMaterialsByTaskId(Long taskId);
    
    List<String> getDistinctMaterialNames();
    
    MaterialDto getMaterialById(Long materialId);
    
    List<MaterialDto> getAllMaterials();
}
