package com.luminescent.repository;

import com.luminescent.entity.SudokuPuzzle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SudokuPuzzleRepository extends JpaRepository<SudokuPuzzle, Long> {
    
    @Query(value = "SELECT * FROM sudoku_puzzles WHERE difficulty = :difficulty ORDER BY RAND() LIMIT 1", nativeQuery = true)
    SudokuPuzzle findRandomByDifficulty(@Param("difficulty") String difficulty);
    
    @Query(value = "SELECT * FROM sudoku_puzzles ORDER BY RAND() LIMIT 1", nativeQuery = true)
    SudokuPuzzle findRandom();
}
