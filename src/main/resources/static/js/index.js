
let currentTimeRange = '5m';
let historyXHR = new XMLHttpRequest();
let refreshInterval = null;

/**
 * Initializes uptime, labels and chart values
 */
function indexInitialization()
{
    showCards();

    currentClockSpeed = document.getElementById("currentClockSpeed");
    currentProcCount = document.getElementById("currentProcCount");
    currentTotalStorage = document.getElementById("currentTotalStorage");
    currentDiskCount = document.getElementById("currentDiskCount");

    cloudLeft = document.getElementById("cloud-left");
    cloudRight = document.getElementById("cloud-right");

    days = document.getElementById("uptime-days");
    hours = document.getElementById("uptime-hours");
    minutes = document.getElementById("uptime-minutes");
    seconds = document.getElementById("uptime-seconds");

    usageXHR = new XMLHttpRequest();
    infoXHR = new XMLHttpRequest();
    uptimeXHR = new XMLHttpRequest();

    startHistoryRefresh();
    sendInfoRequest();
    sendUptimeRequestLoop();
}

/**
 * Changes cards opacity with random sequence
 */
function showCards()
{
    const cards = document.getElementsByClassName("card");
    const versionLabel = document.getElementById("project-version");

    const randomSequenceArray = getRandomSequenceArray();

    for (let i = 0; i < cards.length; i++)
    {
        setTimeout(()=> 
        {
            cards[randomSequenceArray[i]].style.opacity = "1";

            if (randomSequenceArray[i] === 4)
            {
                versionLabel.style.opacity = "1";
            }
        }, 70 * i);
    }
}

/**
 * Generates random sequence
 */
function getRandomSequenceArray()
{
    const buffer = [];

    while (buffer.length < 5)
    {
        const randomNumber = Math.floor(Math.random() * 5);

        if ((buffer.indexOf(randomNumber) === -1))
        {
            buffer.push(randomNumber);
        }
    }

    return buffer;
}

/**
 * Changes time range and refreshes chart
 *
 * @param {string} range time range ('5m', '15m', '1h')
 */
function changeTimeRange(range)
{
    currentTimeRange = range;

    document.querySelectorAll('.time-range-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.getElementById('range-' + range).classList.add('active');

    loadHistoryData();
}

/**
 * Starts automatic history data refresh
 */
function startHistoryRefresh()
{
    loadHistoryData();
    
    if (refreshInterval) {
        clearInterval(refreshInterval);
    }
    
    refreshInterval = setInterval(() => {
        loadHistoryData();
    }, 5000);
}

/**
 * Loads history data from server
 */
function loadHistoryData()
{
    historyXHR.onreadystatechange = function()
    {
        if ((this.readyState === 4) && (this.status === 200))
        {
            const response = JSON.parse(this.response);
            loadHistoryDataToChart(response);
            
            if (response.length > 0) {
                const latestData = response[response.length - 1];
                updateLatestLabels(latestData);
            }
        }
    }

    historyXHR.open("GET", "/api/history?range=" + currentTimeRange);
    historyXHR.send();
}

/**
 * Loads history data to chart
 *
 * @param {Array} historyData array of historical data points
 */
function loadHistoryDataToChart(historyData)
{
    const labels = [];
    const cpuData = [];
    const memoryData = [];
    const diskData = [];

    for (let i = 0; i < historyData.length; i++)
    {
        const data = historyData[i];
        labels.push(formatTimestampForChart(data.timestamp));
        cpuData.push(data.cpuUsage);
        memoryData.push(data.memoryUsage);
        diskData.push(data.diskIoUsage);
    }

    chart.data.labels = labels;
    chart.data.datasets[0].data = cpuData;
    chart.data.datasets[1].data = memoryData;
    chart.data.datasets[2].data = diskData;

    chart.update();
}

/**
 * Formats timestamp to readable time string for chart
 *
 * @param {number} timestamp Unix timestamp in milliseconds
 * @returns {string} formatted time string
 */
function formatTimestampForChart(timestamp)
{
    const date = new Date(timestamp);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return hours + ':' + minutes + ':' + seconds;
}

/**
 * Updates labels with latest data
 *
 * @param {Object} data latest data point
 */
function updateLatestLabels(data)
{
    const latestUsage = {
        processor: data.cpuUsage,
        ram: data.memoryUsage,
        storage: data.diskIoUsage
    };
    labelsTick(latestUsage);
}

/**
 * Sending ajax request to receive usage info (for backward compatibility)
 */
function sendUsageRequest()
{
    usageXHR.onreadystatechange = function()
    {
        if ((this.readyState === 4) && (this.status === 200))
        {
            const response = JSON.parse(this.response);

            labelsTick(response);
            chartTick(response);
        }
    }

    usageXHR.open("GET", "/api/usage");
    usageXHR.send();
}

/**
 * Sending ajax request to receive info about server
 */
function sendInfoRequest()
{
    infoXHR.onreadystatechange = function()
    {
        if ((this.readyState === 4) && (this.status === 200))
        {
            const response = JSON.parse(this.response);

            currentClockSpeed.innerHTML = response.processor.clockSpeed;
            currentProcCount.innerHTML = response.machine.procCount;
            currentTotalStorage.innerHTML = response.storage.total;
            currentDiskCount.innerHTML = response.storage.diskCount;
        }
    }

    infoXHR.open("GET", "/api/info");
    infoXHR.send();
}

/**
 * Sending ajax request to receive server uptime in loop
 */
function sendUptimeRequestLoop()
{
    uptimeXHR.onreadystatechange = function()
    {
        if ((this.readyState === 4) && (this.status === 200))
        {
            const response = JSON.parse(this.response);

            days.innerHTML = response.days;
            hours.innerHTML = response.hours;
            minutes.innerHTML = response.minutes;
            seconds.innerHTML = response.seconds;

            setTimeout(sendUptimeRequestLoop, 1000);
        }
    }

    uptimeXHR.open("GET", "/api/uptime");
    uptimeXHR.send();
}

/**
 * Sending ajax request to receive server uptime (for backward compatibility)
 */
function sendUptimeRequest()
{
    infoXHR.onreadystatechange = function()
    {
        if ((this.readyState === 4) && (this.status === 200))
        {
            const response = JSON.parse(this.response);

            days.innerHTML = response.days;
            hours.innerHTML = response.hours;
            minutes.innerHTML = response.minutes;
            seconds.innerHTML = response.seconds;
        }
    }

    infoXHR.open("GET", "/api/uptime");
    infoXHR.send();
}

/**
 * Animates clouds
 *
 * @param {*} new page
 */
function setCloudAnimation(newSquareScale)
{
    switch (newSquareScale)
    {
        case 1:
        {
            cloudLeft.style.animation = "fade-in-cloud-left 0.3s forwards";
            cloudRight.style.animation = "fade-in-cloud-right 0.3s forwards";
            break;
        }
        case 2:
        {
            cloudLeft.style.animation = "fade-out-cloud-left 0.3s forwards";
            cloudRight.style.animation = "fade-out-cloud-right 0.3s forwards";
            break;
        }
    }
}

/**
 * Changes opacity of control
 *
 * @param {*} new page
 */
function setControlOpacity(newSquareScale)
{
    switch (newSquareScale)
    {
        case 1:
        {
            firstControl.style.opacity = "0.5";
            secondControl.style.opacity = "1";
            break;
        }
        case 2:
        {
            firstControl.style.opacity = "1";
            secondControl.style.opacity = "0.5";
            break;
        }
    }
}