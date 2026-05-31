package com.ghostcoach.backend.repository;

import com.ghostcoach.backend.model.CoachingSession;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SessionRepository extends JpaRepository<CoachingSession, Long> {
    // This automatically generates a SQL query to get a user's history, sorted by
    // newest first
    List<CoachingSession> findByUserIdOrderByCreatedAtDesc(Long userId);
}