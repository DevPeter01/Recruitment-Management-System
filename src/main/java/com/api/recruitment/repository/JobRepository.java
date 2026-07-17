package com.api.recruitment.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.api.recruitment.entity.Job;

@Repository
public interface JobRepository extends JpaRepository<Job, Long> {

}