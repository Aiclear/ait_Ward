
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

    sendUsageRequest();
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
 * Sending ajax request to receive usage info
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
            checkThresholds(response);

            sendInfoRequest();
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

            sendUptimeRequest();
        }
    }

    infoXHR.open("GET", "/api/info");
    infoXHR.send();
}

/**
 * Sending ajax request to receive server uptime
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

            sendUsageRequest()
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

var alertThresholds = {
    cpu: { enabled: false, maxThreshold: 90, minThreshold: 10 },
    memory: { enabled: false, maxThreshold: 85, minThreshold: 10 },
    storage: { enabled: false, maxThreshold: 90, minThreshold: 10 }
};

var lastAlertTime = {
    cpu: 0,
    memory: 0,
    storage: 0
};

var ALERT_COOLDOWN = 30000;

function loadAlertThresholds()
{
    var xhr = new XMLHttpRequest();
    xhr.onreadystatechange = function()
    {
        if ((this.readyState === 4) && (this.status === 200))
        {
            var response = JSON.parse(this.response);
            if (response.cpu) alertThresholds.cpu = response.cpu;
            if (response.memory) alertThresholds.memory = response.memory;
            if (response.storage) alertThresholds.storage = response.storage;
        }
    }
    xhr.open("GET", "/api/alertThresholds");
    xhr.send();
}

function saveAlertThresholds()
{
    var xhr = new XMLHttpRequest();
    xhr.onreadystatechange = function()
    {
        if ((this.readyState === 4) && (this.status === 200))
        {
            Swal.fire({
                icon: 'success',
                title: 'Saved!',
                text: 'Alert thresholds have been saved successfully.',
                timer: 2000,
                showConfirmButton: false
            });
        }
    }
    xhr.open("POST", "/api/alertThresholds");
    xhr.setRequestHeader("Content-Type", "application/json");
    xhr.send(JSON.stringify(alertThresholds));
}

function checkThresholds(usageData)
{
    var now = Date.now();

    if (alertThresholds.cpu.enabled)
    {
        if (alertThresholds.cpu.maxThreshold !== null && usageData.processor > alertThresholds.cpu.maxThreshold)
        {
            if (now - lastAlertTime.cpu > ALERT_COOLDOWN)
            {
                showAlert('CPU Usage Too High', 'CPU usage is at ' + usageData.processor + '%, which exceeds the threshold of ' + alertThresholds.cpu.maxThreshold + '%', 'warning');
                lastAlertTime.cpu = now;
            }
        }
        else if (alertThresholds.cpu.minThreshold !== null && usageData.processor < alertThresholds.cpu.minThreshold)
        {
            if (now - lastAlertTime.cpu > ALERT_COOLDOWN)
            {
                showAlert('CPU Usage Too Low', 'CPU usage is at ' + usageData.processor + '%, which is below the threshold of ' + alertThresholds.cpu.minThreshold + '%', 'info');
                lastAlertTime.cpu = now;
            }
        }
    }

    if (alertThresholds.memory.enabled)
    {
        if (alertThresholds.memory.maxThreshold !== null && usageData.ram > alertThresholds.memory.maxThreshold)
        {
            if (now - lastAlertTime.memory > ALERT_COOLDOWN)
            {
                showAlert('Memory Usage Too High', 'Memory usage is at ' + usageData.ram + '%, which exceeds the threshold of ' + alertThresholds.memory.maxThreshold + '%', 'warning');
                lastAlertTime.memory = now;
            }
        }
        else if (alertThresholds.memory.minThreshold !== null && usageData.ram < alertThresholds.memory.minThreshold)
        {
            if (now - lastAlertTime.memory > ALERT_COOLDOWN)
            {
                showAlert('Memory Usage Too Low', 'Memory usage is at ' + usageData.ram + '%, which is below the threshold of ' + alertThresholds.memory.minThreshold + '%', 'info');
                lastAlertTime.memory = now;
            }
        }
    }

    if (alertThresholds.storage.enabled)
    {
        if (alertThresholds.storage.maxThreshold !== null && usageData.storage > alertThresholds.storage.maxThreshold)
        {
            if (now - lastAlertTime.storage > ALERT_COOLDOWN)
            {
                showAlert('Storage Usage Too High', 'Storage usage is at ' + usageData.storage + '%, which exceeds the threshold of ' + alertThresholds.storage.maxThreshold + '%', 'warning');
                lastAlertTime.storage = now;
            }
        }
        else if (alertThresholds.storage.minThreshold !== null && usageData.storage < alertThresholds.storage.minThreshold)
        {
            if (now - lastAlertTime.storage > ALERT_COOLDOWN)
            {
                showAlert('Storage Usage Too Low', 'Storage usage is at ' + usageData.storage + '%, which is below the threshold of ' + alertThresholds.storage.minThreshold + '%', 'info');
                lastAlertTime.storage = now;
            }
        }
    }
}

function showAlert(title, message, icon)
{
    Swal.fire({
        icon: icon,
        title: title,
        text: message,
        confirmButtonText: 'OK',
        toast: false,
        position: 'center'
    });
}

function openAlertSettings()
{
    Swal.fire({
        title: 'Alert Threshold Settings',
        html:
            '<div style="text-align: left; padding: 10px;">' +
            '<h4 style="margin-bottom: 15px; color: #666;">CPU Settings</h4>' +
            '<label style="display: flex; align-items: center; margin-bottom: 10px;">' +
            '<input type="checkbox" id="cpu-enabled" ' + (alertThresholds.cpu.enabled ? 'checked' : '') + ' style="margin-right: 10px;"> Enable CPU Alerts' +
            '</label>' +
            '<div style="margin-left: 25px; margin-bottom: 15px;">' +
            '<label style="display: block; margin-bottom: 5px;">Max Threshold (%):</label>' +
            '<input type="number" id="cpu-max" value="' + alertThresholds.cpu.maxThreshold + '" min="0" max="100" style="width: 100%; padding: 5px; margin-bottom: 10px;">' +
            '<label style="display: block; margin-bottom: 5px;">Min Threshold (%):</label>' +
            '<input type="number" id="cpu-min" value="' + alertThresholds.cpu.minThreshold + '" min="0" max="100" style="width: 100%; padding: 5px;">' +
            '</div>' +
            
            '<h4 style="margin-bottom: 15px; color: #666;">Memory Settings</h4>' +
            '<label style="display: flex; align-items: center; margin-bottom: 10px;">' +
            '<input type="checkbox" id="memory-enabled" ' + (alertThresholds.memory.enabled ? 'checked' : '') + ' style="margin-right: 10px;"> Enable Memory Alerts' +
            '</label>' +
            '<div style="margin-left: 25px; margin-bottom: 15px;">' +
            '<label style="display: block; margin-bottom: 5px;">Max Threshold (%):</label>' +
            '<input type="number" id="memory-max" value="' + alertThresholds.memory.maxThreshold + '" min="0" max="100" style="width: 100%; padding: 5px; margin-bottom: 10px;">' +
            '<label style="display: block; margin-bottom: 5px;">Min Threshold (%):</label>' +
            '<input type="number" id="memory-min" value="' + alertThresholds.memory.minThreshold + '" min="0" max="100" style="width: 100%; padding: 5px;">' +
            '</div>' +
            
            '<h4 style="margin-bottom: 15px; color: #666;">Storage Settings</h4>' +
            '<label style="display: flex; align-items: center; margin-bottom: 10px;">' +
            '<input type="checkbox" id="storage-enabled" ' + (alertThresholds.storage.enabled ? 'checked' : '') + ' style="margin-right: 10px;"> Enable Storage Alerts' +
            '</label>' +
            '<div style="margin-left: 25px;">' +
            '<label style="display: block; margin-bottom: 5px;">Max Threshold (%):</label>' +
            '<input type="number" id="storage-max" value="' + alertThresholds.storage.maxThreshold + '" min="0" max="100" style="width: 100%; padding: 5px; margin-bottom: 10px;">' +
            '<label style="display: block; margin-bottom: 5px;">Min Threshold (%):</label>' +
            '<input type="number" id="storage-min" value="' + alertThresholds.storage.minThreshold + '" min="0" max="100" style="width: 100%; padding: 5px;">' +
            '</div>' +
            '</div>',
        showCancelButton: true,
        confirmButtonText: 'Save',
        cancelButtonText: 'Cancel',
        width: 500,
        preConfirm: function()
        {
            alertThresholds.cpu.enabled = document.getElementById('cpu-enabled').checked;
            alertThresholds.cpu.maxThreshold = parseInt(document.getElementById('cpu-max').value);
            alertThresholds.cpu.minThreshold = parseInt(document.getElementById('cpu-min').value);
            
            alertThresholds.memory.enabled = document.getElementById('memory-enabled').checked;
            alertThresholds.memory.maxThreshold = parseInt(document.getElementById('memory-max').value);
            alertThresholds.memory.minThreshold = parseInt(document.getElementById('memory-min').value);
            
            alertThresholds.storage.enabled = document.getElementById('storage-enabled').checked;
            alertThresholds.storage.maxThreshold = parseInt(document.getElementById('storage-max').value);
            alertThresholds.storage.minThreshold = parseInt(document.getElementById('storage-min').value);
            
            return true;
        }
    }).then(function(result)
    {
        if (result.isConfirmed)
        {
            saveAlertThresholds();
        }
    });
}

document.addEventListener('DOMContentLoaded', function()
{
    loadAlertThresholds();
    
    var alertSettingsBtn = document.getElementById('alert-settings-btn');
    if (alertSettingsBtn)
    {
        alertSettingsBtn.addEventListener('click', openAlertSettings);
    }
});