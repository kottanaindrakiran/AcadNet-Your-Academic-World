package com.acadnet.repository;

import com.acadnet.model.Message;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface MessageRepository extends JpaRepository<Message, UUID> {

    @Query("SELECT m FROM Message m WHERE (m.sender.id = :user1 AND m.receiver.id = :user2) " +
            "OR (m.sender.id = :user2 AND m.receiver.id = :user1) ORDER BY m.createdAt DESC")
    Page<Message> findDirectMessages(@Param("user1") UUID user1, @Param("user2") UUID user2, Pageable pageable);

    @Query("SELECT m FROM Message m WHERE m.groupId = :groupId ORDER BY m.createdAt DESC")
    Page<Message> findGroupMessages(@Param("groupId") UUID groupId, Pageable pageable);

    @Query("SELECT m FROM Message m WHERE m.id IN (" +
            "SELECT MAX(m2.id) FROM Message m2 WHERE m2.sender.id = :userId OR m2.receiver.id = :userId " +
            "GROUP BY CASE WHEN m2.sender.id = :userId THEN m2.receiver.id ELSE m2.sender.id END" +
            ") ORDER BY m.createdAt DESC")
    List<Message> findRecentConversations(@Param("userId") UUID userId);

    long countByReceiverIdAndIsReadFalse(UUID receiverId);
}
