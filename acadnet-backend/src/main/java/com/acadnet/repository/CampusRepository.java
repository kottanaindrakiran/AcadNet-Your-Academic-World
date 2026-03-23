package com.acadnet.repository;

import com.acadnet.model.Campus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CampusRepository extends JpaRepository<Campus, UUID> {
    List<Campus> findByCollegeId(UUID collegeId);

    Optional<Campus> findByOsmId(String osmId);
}
