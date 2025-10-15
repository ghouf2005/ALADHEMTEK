package com.aledhemtek.repositories;

import com.aledhemtek.model.Material;
import com.aledhemtek.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MaterialRepository extends JpaRepository<Material, Long> {
    
    @Query("SELECT DISTINCT m.name FROM Material m ORDER BY m.name")
    List<String> findDistinctMaterialNames();
    
    // Alias pour findDistinctMaterialNames pour compatibilité
    @Query("SELECT DISTINCT m.name FROM Material m ORDER BY m.name")
    List<String> findDistinctNames();
    
    List<Material> findByTask(Task task);
}
