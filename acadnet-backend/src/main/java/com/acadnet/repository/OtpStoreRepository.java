package com.acadnet.repository;

import com.acadnet.model.OtpStore;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface OtpStoreRepository extends JpaRepository<OtpStore, UUID> {
    Optional<OtpStore> findTopByEmailOrderByCreatedAtDesc(String email);
}
