package dev.leons.ward.dto;

import lombok.Getter;
import lombok.Setter;

/**
 * ProcessDto is a values container for presenting process information
 *
 * @author Rudolf Barbu
 * @version 1.0.0
 */
@Getter
@Setter
public class ProcessDto implements Comparable<ProcessDto>
{
    /**
     * Process name
     */
    private String name;

    /**
     * Process ID
     */
    private int pid;

    /**
     * CPU usage percentage
     */
    private double cpuPercent;

    /**
     * Memory usage percentage
     */
    private double memoryPercent;

    /**
     * Process state
     */
    private String state;

    @Override
    public int compareTo(ProcessDto other)
    {
        return Double.compare(other.cpuPercent, this.cpuPercent);
    }
}
