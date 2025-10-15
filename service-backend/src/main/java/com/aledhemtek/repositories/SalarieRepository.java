package com.aledhemtek.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import com.aledhemtek.model.Salarie;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface SalarieRepository extends JpaRepository<Salarie, Long> {
    Optional<Salarie> findByEmail(String email);
    List<Salarie> findByProfessionIgnoreCase(String profession);
    @Query("""
    SELECT s FROM Salarie s
    JOIN s.roles r
    WHERE r.name = 'CONSULTANT'
      AND s.status = 'APPROVED'
      AND s.reservations IS EMPTY
""")
    List<Salarie> findUnassignedApprovedConsultants();

    /*List<Salarie> findByAssignedFalse();
    List<Salarie> findByAssignedFalseAndProfession(String profession);*/

}
