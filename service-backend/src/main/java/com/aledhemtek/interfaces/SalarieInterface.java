package com.aledhemtek.interfaces;

import com.aledhemtek.dto.SalarieDTO;

import java.util.List;

public interface SalarieInterface {
    List<SalarieDTO> getAllSalaries();
    SalarieDTO getSalarieById(Long id);
    SalarieDTO approveSalarie(Long id);
    SalarieDTO rejectSalarie(Long id);
    SalarieDTO updateSalarie(Long id, SalarieDTO dto);
    void deleteSalarie(Long id);
}
