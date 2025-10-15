package com.aledhemtek.repositories;

import com.aledhemtek.model.Rate;
import com.aledhemtek.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RateRepository extends JpaRepository<Rate, Long> {

    @Query("SELECT r.price FROM Rate r WHERE r.task.id = :taskId AND r.endDate IS NULL")
    Double findCurrentPriceByTaskId(Long taskId);
    
    List<Rate> findByTaskAndEndDateIsNull(Task task);
    
    List<Rate> findByTaskOrderByStartDateDesc(Task task);
    
    List<Rate> findByTask(Task task);
}
