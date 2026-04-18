package com.luminescent.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "sudoku_puzzles")
public class SudokuPuzzle {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "puzzle_data", nullable = false, columnDefinition = "TEXT")
    private String puzzleData;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String solution;

    @Column(nullable = false)
    private String difficulty; // easy, medium, hard

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getPuzzleData() { return puzzleData; }
    public void setPuzzleData(String puzzleData) { this.puzzleData = puzzleData; }
    public String getSolution() { return solution; }
    public void setSolution(String solution) { this.solution = solution; }
    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
}
