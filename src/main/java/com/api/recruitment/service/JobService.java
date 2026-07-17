package com.api.recruitment.service;

import java.util.List;

import com.api.recruitment.entity.Job;

public interface JobService {

    Job addJob(Job job);

    List<Job> getAllJobs();

    Job getJobById(Long jobId);

    Job updateJob(Long jobId, Job job);

    void deleteJob(Long jobId);

}