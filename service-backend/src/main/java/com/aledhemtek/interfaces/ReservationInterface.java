package com.aledhemtek.interfaces;

import com.aledhemtek.dto.ReservationDTO;


import java.util.List;

public interface ReservationInterface {
    List<ReservationDTO> getMyReservations();

    List<ReservationDTO> getAllReservations();
    ReservationDTO getReservationById(Long id);
    ReservationDTO createReservation(ReservationDTO dto);
    ReservationDTO updateReservation(Long id, ReservationDTO dto);

    void deleteReservation(Long id);
    ReservationDTO assignConsultantToReservation(Long reservationId, Long salarieId);

}
