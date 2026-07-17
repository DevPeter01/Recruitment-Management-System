package com.api.recruitment.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.api.recruitment.entity.Application;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long>{
    List<Application> findByCandidateCandidateId(Long candidateId);
}