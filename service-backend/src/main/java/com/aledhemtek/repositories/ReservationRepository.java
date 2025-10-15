package com.aledhemtek.repositories;



import com.aledhemtek.enums.ReservationStatus;
import com.aledhemtek.model.Client;
import com.aledhemtek.model.Reservation;
import com.aledhemtek.model.Salarie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;


@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    List<Reservation> findByClient(com.aledhemtek.model.Client client);

    List<Reservation> findByStatus(ReservationStatus status);

    List<Reservation> findByClientId(Long clientId);

    boolean existsBySalarieAndStartday(Salarie salarie, LocalDate startday);
    @Query("""
    SELECT r 
    FROM Reservation r 
    JOIN FETCH r.client 
    /*JOIN FETCH r.service*/
    LEFT JOIN FETCH r.salarie
    WHERE r.id = :id
""")
    Reservation findByIdWithClientServiceAndSalarie(@Param("id") Long id);

    @Query("SELECT r.salarie FROM Reservation r WHERE DATE(r.startday) = :date AND r.salarie IS NOT NULL")
    List<Salarie> findConsultantsReservedAt(@Param("date") LocalDate date);

    //for consultant to retrieve their own reservations assignememnts
    @Query("SELECT r FROM Reservation r WHERE r.salarie.id = :salarieId")
    List<Reservation> findAssignedReservationsBySalarieId(@Param("salarieId") Long salarieId);

}