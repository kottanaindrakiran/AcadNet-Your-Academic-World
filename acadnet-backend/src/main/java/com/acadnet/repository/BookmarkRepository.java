package com.acadnet.repository;

import com.acadnet.model.Bookmark;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BookmarkRepository extends JpaRepository<Bookmark, UUID> {
    List<Bookmark> findByUserIdOrderByCreatedAtDesc(UUID userId);

    Optional<Bookmark> findByUserIdAndPostId(UUID userId, UUID postId);

    Optional<Bookmark> findByUserIdAndProjectId(UUID userId, UUID projectId);
}
