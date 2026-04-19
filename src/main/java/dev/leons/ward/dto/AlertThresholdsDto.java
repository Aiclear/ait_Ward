package dev.leons.ward.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AlertThresholdsDto
{
    private CpuThresholds cpu;
    private MemoryThresholds memory;
    private StorageThresholds storage;

    @Getter
    @Setter
    public static class CpuThresholds
    {
        private boolean enabled;
        private Integer maxThreshold;
        private Integer minThreshold;
    }

    @Getter
    @Setter
    public static class MemoryThresholds
    {
        private boolean enabled;
        private Integer maxThreshold;
        private Integer minThreshold;
    }

    @Getter
    @Setter
    public static class StorageThresholds
    {
        private boolean enabled;
        private Integer maxThreshold;
        private Integer minThreshold;
    }
}
