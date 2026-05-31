package com.ghostcoach.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.util.List;

@Data
@Entity
@Table(name = "coaching_sessions")
public class CoachingSession {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId;
    private String imagePath;
    private LocalDateTime createdAt = LocalDateTime.now();

    private Integer overallScore;

    @JdbcTypeCode(SqlTypes.JSON)
    private List<String> strengths;

    @JdbcTypeCode(SqlTypes.JSON)
    private List<String> areasToImprove;

    @Column(columnDefinition = "TEXT")
    private String priorityFix;

    @Column(columnDefinition = "TEXT")
    private String drillSuggestion;

    private String confidenceLevel;
}