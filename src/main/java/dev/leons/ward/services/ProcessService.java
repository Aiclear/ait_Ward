package dev.leons.ward.services;

import dev.leons.ward.Ward;
import dev.leons.ward.dto.ProcessDto;
import dev.leons.ward.exceptions.ApplicationNotConfiguredException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import oshi.SystemInfoFFM;
import oshi.software.os.OSProcess;
import oshi.software.os.OperatingSystem;
import oshi.util.Util;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/**
 * ProcessService provides process information
 *
 * @author Rudolf Barbu
 * @version 1.0.0
 */
@Service
public class ProcessService
{
    /**
     * Autowired SystemInfo object
     * Used for getting process information
     */
    @Autowired
    private SystemInfoFFM systemInfo;

    /**
     * Sort type enumeration
     */
    public enum SortType
    {
        CPU, MEMORY
    }

    /**
     * Converts process state to readable string
     *
     * @param state OSProcess.State enum
     * @return readable state string
     */
    private String getProcessState(OSProcess.State state)
    {
        if (state == null)
        {
            return "Unknown";
        }
        return switch (state)
        {
            case RUNNING -> "Running";
            case SLEEPING -> "Sleeping";
            case WAITING -> "Waiting";
            case STOPPED -> "Stopped";
            case ZOMBIE -> "Zombie";
            case NEW -> "New";
            case OTHER -> "Other";
            default -> "Unknown";
        };
    }

    /**
     * Gets top processes sorted by CPU or memory usage
     *
     * @param sortType type of sorting (CPU or MEMORY)
     * @param limit maximum number of processes to return
     * @return list of process DTOs
     */
    private List<ProcessDto> getTopProcesses(SortType sortType, int limit)
    {
        OperatingSystem os = systemInfo.getOperatingSystem();
        
        List<OSProcess> processes = os.getProcesses(null, OperatingSystem.ProcessSorting.CPU_DESC, limit + 10);
        
        long[] prevCpuTimes = new long[processes.size()];
        long[] prevUpTimes = new long[processes.size()];
        int[] pids = new int[processes.size()];
        
        for (int i = 0; i < processes.size(); i++)
        {
            OSProcess proc = processes.get(i);
            pids[i] = proc.getProcessID();
            prevCpuTimes[i] = proc.getKernelTime() + proc.getUserTime();
            prevUpTimes[i] = proc.getUpTime();
        }
        
        Util.sleep(500);
        
        List<ProcessDto> processDtos = new ArrayList<>();
        
        for (int i = 0; i < processes.size(); i++)
        {
            OSProcess proc = os.getProcess(pids[i]);
            if (proc == null)
            {
                continue;
            }
            
            ProcessDto dto = new ProcessDto();
            dto.setName(proc.getName());
            dto.setPid(proc.getProcessID());
            dto.setState(getProcessState(proc.getState()));
            
            long currCpuTime = proc.getKernelTime() + proc.getUserTime();
            long currUpTime = proc.getUpTime();
            long cpuTimeDelta = currCpuTime - prevCpuTimes[i];
            long upTimeDelta = currUpTime - prevUpTimes[i];
            
            int logicalProcessorCount = systemInfo.getHardware().getProcessor().getLogicalProcessorCount();
            
            if (upTimeDelta > 0)
            {
                double cpuPercent = (cpuTimeDelta * 100d / upTimeDelta) / logicalProcessorCount;
                dto.setCpuPercent(Math.min(100.0, Math.max(0.0, cpuPercent)));
            }
            else
            {
                dto.setCpuPercent(0.0);
            }
            
            long totalMemory = systemInfo.getHardware().getMemory().getTotal();
            if (totalMemory > 0)
            {
                double memoryPercent = (proc.getResidentSetSize() * 100d) / totalMemory;
                dto.setMemoryPercent(Math.max(0.0, memoryPercent));
            }
            else
            {
                dto.setMemoryPercent(0.0);
            }
            
            processDtos.add(dto);
        }
        
        if (sortType == SortType.CPU)
        {
            processDtos.sort(Comparator.comparingDouble(ProcessDto::getCpuPercent).reversed());
        }
        else
        {
            processDtos.sort(Comparator.comparingDouble(ProcessDto::getMemoryPercent).reversed());
        }
        
        return processDtos.stream()
            .limit(limit)
            .toList();
    }

    /**
     * Gets top 5 processes with default CPU sorting
     *
     * @return list of top 5 processes
     */
    public List<ProcessDto> getTopProcesses() throws ApplicationNotConfiguredException
    {
        return getTopProcesses(SortType.CPU, 5);
    }

    /**
     * Gets top 5 processes with specified sorting
     *
     * @param sortBy sort type ("cpu" or "memory")
     * @return list of top 5 processes
     */
    public List<ProcessDto> getTopProcesses(String sortBy) throws ApplicationNotConfiguredException
    {
        if (!Ward.isFirstLaunch())
        {
            SortType sortType = "memory".equalsIgnoreCase(sortBy) ? SortType.MEMORY : SortType.CPU;
            return getTopProcesses(sortType, 5);
        }
        else
        {
            throw new ApplicationNotConfiguredException();
        }
    }
}
