package dev.leons.ward.services;

import dev.leons.ward.Ward;
import dev.leons.ward.dto.UsageDto;
import dev.leons.ward.exceptions.ApplicationNotConfiguredException;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import oshi.SystemInfoFFM;
import oshi.hardware.CentralProcessor;
import oshi.hardware.GlobalMemory;
import oshi.hardware.HWDiskStore;
import oshi.util.Util;

import java.util.List;
import java.util.concurrent.atomic.AtomicReference;

/**
 * UsageService provides principal information of processor, RAM and storage usage to rest controller
 *
 * @author Rudolf Barbu
 * @version 1.0.4
 */
@Service
public class UsageService
{
    @Autowired
    private SystemInfoFFM systemInfo;

    private final AtomicReference<DiskStats> prevDiskStats = new AtomicReference<>(null);
    private final AtomicReference<CpuStats> prevCpuStats = new AtomicReference<>(null);

    private static class DiskStats {
        long timestamp;
        long totalTransferTime;
        long totalReads;
        long totalWrites;

        DiskStats(long timestamp, long totalTransferTime, long totalReads, long totalWrites) {
            this.timestamp = timestamp;
            this.totalTransferTime = totalTransferTime;
            this.totalReads = totalReads;
            this.totalWrites = totalWrites;
        }
    }

    private static class CpuStats {
        long timestamp;
        long totalTicks;
        long idleTicks;

        CpuStats(long timestamp, long totalTicks, long idleTicks) {
            this.timestamp = timestamp;
            this.totalTicks = totalTicks;
            this.idleTicks = idleTicks;
        }
    }

    @PostConstruct
    public void init() {
        prevDiskStats.set(getCurrentDiskStats());
        prevCpuStats.set(getCurrentCpuStats());
        Util.sleep(100);
    }

    private DiskStats getCurrentDiskStats() {
        List<HWDiskStore> diskStores = systemInfo.getHardware().getDiskStores();
        long totalTransferTime = 0;
        long totalReads = 0;
        long totalWrites = 0;

        for (HWDiskStore diskStore : diskStores) {
            diskStore.updateAttributes();
            totalTransferTime += diskStore.getTransferTime();
            totalReads += diskStore.getReads();
            totalWrites += diskStore.getWrites();
        }

        return new DiskStats(System.currentTimeMillis(), totalTransferTime, totalReads, totalWrites);
    }

    private CpuStats getCurrentCpuStats() {
        CentralProcessor centralProcessor = systemInfo.getHardware().getProcessor();
        long[] ticksArray = centralProcessor.getSystemCpuLoadTicks();
        long totalTicks = 0;
        for (long tick : ticksArray) {
            totalTicks += tick;
        }
        long idleTicks = ticksArray[CentralProcessor.TickType.IDLE.getIndex()];
        return new CpuStats(System.currentTimeMillis(), totalTicks, idleTicks);
    }

    public int getProcessor() {
        CpuStats currStats = getCurrentCpuStats();
        CpuStats prevStats = prevCpuStats.getAndSet(currStats);

        if (prevStats == null) {
            return 0;
        }

        long idleTicksDelta = currStats.idleTicks - prevStats.idleTicks;
        long totalTicksDelta = currStats.totalTicks - prevStats.totalTicks;

        if (totalTicksDelta == 0) {
            return 0;
        }

        return (int) ((1 - (double) idleTicksDelta / totalTicksDelta) * 100);
    }

    public int getRam() {
        GlobalMemory globalMemory = systemInfo.getHardware().getMemory();
        long totalMemory = globalMemory.getTotal();
        long availableMemory = globalMemory.getAvailable();

        if (totalMemory == 0) {
            return 0;
        }

        return (int) (100 - ((double) availableMemory / totalMemory * 100));
    }

    public int getDiskIoUsage() {
        DiskStats currStats = getCurrentDiskStats();
        DiskStats prevStats = prevDiskStats.getAndSet(currStats);

        if (prevStats == null) {
            return 0;
        }

        long timeDelta = currStats.timestamp - prevStats.timestamp;
        long transferTimeDelta = currStats.totalTransferTime - prevStats.totalTransferTime;

        if (timeDelta <= 0 || transferTimeDelta < 0) {
            return 0;
        }

        int ioUsage = (int) ((double) transferTimeDelta / timeDelta * 100);
        
        return Math.min(Math.max(ioUsage, 0), 100);
    }

    public UsageDto getUsage() throws ApplicationNotConfiguredException
    {
        if (!Ward.isFirstLaunch())
        {
            UsageDto usageDto = new UsageDto();

            usageDto.setProcessor(getProcessor());
            usageDto.setRam(getRam());
            usageDto.setStorage(getDiskIoUsage());

            return usageDto;
        }
        else
        {
            throw new ApplicationNotConfiguredException();
        }
    }

    public UsageDto collectUsageForHistory() {
        UsageDto usageDto = new UsageDto();
        usageDto.setProcessor(getProcessor());
        usageDto.setRam(getRam());
        usageDto.setStorage(getDiskIoUsage());
        return usageDto;
    }
}