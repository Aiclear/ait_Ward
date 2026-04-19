package dev.leons.ward.controllers;

import dev.leons.ward.dto.ProcessDto;
import dev.leons.ward.exceptions.ApplicationNotConfiguredException;
import dev.leons.ward.services.ProcessService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * ProcessController displays responses from rest API for process information
 *
 * @author Rudolf Barbu
 * @version 1.0.0
 */
@RestController
@RequestMapping(value = "/api/processes")
public class ProcessController
{
    /**
     * Autowired ProcessService object
     * Used for getting process information
     */
    @Autowired
    private ProcessService processService;

    /**
     * Get request to display top processes
     *
     * @param sortBy optional parameter to sort by "cpu" or "memory", defaults to "cpu"
     * @return ResponseEntity to servlet
     */
    @GetMapping
    public ResponseEntity<List<ProcessDto>> getTopProcesses(
        @RequestParam(name = "sortBy", defaultValue = "cpu") String sortBy) 
        throws ApplicationNotConfiguredException
    {
        return new ResponseEntity<>(processService.getTopProcesses(sortBy), HttpStatus.OK);
    }
}
