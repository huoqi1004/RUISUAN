// 全局图表实例
let dataChart = null;

// 模拟销售数据
const salesData = {
    2025: {
        1: 120000,
        2: 135000,
        3: 150000,
        4: 145000,
        5: 160000,
        6: 175000,
        7: 180000,
        8: 195000,
        9: 210000,
        10: 225000,
        11: 240000,
        12: 260000
    },
    2024: {
        1: 100000,
        2: 110000,
        3: 120000,
        4: 125000,
        5: 130000,
        6: 140000,
        7: 145000,
        8: 150000,
        9: 160000,
        10: 170000,
        11: 180000,
        12: 200000
    }
};

// 模拟用户数据
const userData = {
    monthlyActiveUsers: {
        2025: {
            1: 5000,
            2: 5500,
            3: 6000,
            4: 6200,
            5: 6500,
            6: 6800,
            7: 7000,
            8: 7200,
            9: 7500,
            10: 7800,
            11: 8000,
            12: 8200
        }
    },
    userRetention: {
        day1: 85,
        day7: 65,
        day30: 40
    }
};

// 生成图表
function generateChart(type, labels, data, title) {
    const ctx = document.getElementById('dataChart').getContext('2d');
    
    // 销毁现有图表
    if (dataChart) {
        dataChart.destroy();
    }
    
    dataChart = new Chart(ctx, {
        type: type,
        data: {
            labels: labels,
            datasets: [{
                label: title,
                data: data,
                backgroundColor: [
                    'rgba(102, 126, 234, 0.6)',
                    'rgba(118, 75, 162, 0.6)',
                    'rgba(255, 206, 86, 0.6)',
                    'rgba(75, 192, 192, 0.6)',
                    'rgba(153, 102, 255, 0.6)',
                    'rgba(255, 159, 64, 0.6)',
                    'rgba(255, 99, 132, 0.6)',
                    'rgba(54, 162, 235, 0.6)',
                    'rgba(255, 205, 86, 0.6)',
                    'rgba(83, 102, 255, 0.6)',
                    'rgba(153, 205, 255, 0.6)',
                    'rgba(205, 153, 255, 0.6)'
                ],
                borderColor: [
                    'rgba(102, 126, 234, 1)',
                    'rgba(118, 75, 162, 1)',
                    'rgba(255, 206, 86, 1)',
                    'rgba(75, 192, 192, 1)',
                    'rgba(153, 102, 255, 1)',
                    'rgba(255, 159, 64, 1)',
                    'rgba(255, 99, 132, 1)',
                    'rgba(54, 162, 235, 1)',
                    'rgba(255, 205, 86, 1)',
                    'rgba(83, 102, 255, 1)',
                    'rgba(153, 205, 255, 1)',
                    'rgba(205, 153, 255, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: title,
                    font: {
                        size: 16
                    }
                },
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            if (type === 'bar' || type === 'line') {
                                return value.toLocaleString('zh-CN');
                            }
                            return value;
                        }
                    }
                }
            }
        }
    });
}

// DOM 元素
const chatHistory = document.getElementById('chatHistory');
const userInput = document.getElementById('userInput');
const sendButton = document.getElementById('sendButton');
const voiceButton = document.getElementById('voiceButton');

// 语音识别相关
let recognition = null;
let isListening = false;

// 初始化应用
function initApp() {
    sendButton.addEventListener('click', sendMessage);
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    
    // 初始化语音识别
    initVoiceRecognition();
}

// 初始化语音识别
function initVoiceRecognition() {
    // 检查浏览器是否支持语音识别
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        
        // 配置语音识别
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'zh-CN'; // 设置为中文
        
        // 语音识别结果处理
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            userInput.value = transcript;
            voiceButton.classList.remove('active');
            isListening = false;
            // 自动发送语音识别结果
            sendMessage();
        };
        
        // 语音识别错误处理
        recognition.onerror = (event) => {
            console.error('语音识别错误:', event.error);
            voiceButton.classList.remove('active');
            isListening = false;
            // 显示错误消息
            addMessage('语音识别失败，请重试或使用文字输入。', 'bot');
        };
        
        // 语音识别结束处理
        recognition.onend = () => {
            voiceButton.classList.remove('active');
            isListening = false;
        };
        
        // 添加语音按钮事件监听
        voiceButton.addEventListener('click', toggleVoiceRecognition);
        
        console.log('语音识别初始化成功');
    } else {
        console.warn('您的浏览器不支持语音识别功能');
        // 隐藏语音按钮或禁用
        voiceButton.style.opacity = '0.5';
        voiceButton.style.cursor = 'not-allowed';
    }
}

// 切换语音识别状态
function toggleVoiceRecognition() {
    if (!recognition) {
        addMessage('您的浏览器不支持语音识别功能', 'bot');
        return;
    }
    
    if (isListening) {
        // 停止语音识别
        recognition.stop();
        voiceButton.classList.remove('active');
        isListening = false;
    } else {
        // 开始语音识别
        recognition.start();
        voiceButton.classList.add('active');
        isListening = true;
        addMessage('我正在听，请开始说话...', 'bot');
    }
}

// 发送消息
function sendMessage() {
    const message = userInput.value.trim();
    if (!message) return;
    
    // 显示用户消息
    addMessage(message, 'user');
    userInput.value = '';
    
    // 模拟思考延迟
    const botMessageDiv = addLoadingMessage();
    
    setTimeout(() => {
        // 移除加载动画
        botMessageDiv.remove();
        
        // 处理用户消息
        handleUserMessage(message);
    }, 1000);
}

// 添加消息到聊天记录
function addMessage(content, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}-message`;
    
    const now = new Date();
    const timeString = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    
    messageDiv.innerHTML = `
        <div class="message-content">
            <p>${content}</p>
        </div>
        <div class="message-time">${timeString}</div>
    `;
    
    chatHistory.appendChild(messageDiv);
    chatHistory.scrollTop = chatHistory.scrollHeight;
    
    return messageDiv;
}

// 添加加载消息
function addLoadingMessage() {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot-message';
    messageDiv.innerHTML = `
        <div class="message-content">
            <div class="loading-indicator"></div>
        </div>
    `;
    
    chatHistory.appendChild(messageDiv);
    chatHistory.scrollTop = chatHistory.scrollHeight;
    
    return messageDiv;
}

// 处理用户消息
function handleUserMessage(message) {
    const lowerMessage = message.toLowerCase();
    let response = '';
    
    // 销售数据查询
    if (lowerMessage.includes('销售') || lowerMessage.includes('营收') || lowerMessage.includes('业绩')) {
        if (lowerMessage.includes('2025') || lowerMessage.includes('今年')) {
            const totalSales2025 = calculateTotalSales(2025);
            const avgMonthlySales2025 = calculateAverageMonthlySales(2025);
            const growthRate = calculateGrowthRate(2024, 2025);
            
            response = `2025年销售数据分析：
- 总销售额：${formatNumber(totalSales2025)} 元
- 月均销售额：${formatNumber(avgMonthlySales2025)} 元
- 同比增长率：${growthRate.toFixed(1)}%

2025年销售额呈现持续增长趋势，特别是下半年增长显著。`;
            
            // 生成2025年销售数据图表
            const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
            const salesValues = Object.values(salesData[2025]);
            generateChart('bar', months, salesValues, '2025年月度销售额');
        } else if (lowerMessage.includes('2024') || lowerMessage.includes('去年')) {
            const totalSales2024 = calculateTotalSales(2024);
            response = `2024年总销售额为 ${formatNumber(totalSales2024)} 元。`;
            
            // 生成2024年销售数据图表
            const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
            const salesValues = Object.values(salesData[2024]);
            generateChart('bar', months, salesValues, '2024年月度销售额');
        } else {
            response = '请指定具体年份，我可以为您分析2024年或2025年的销售数据。';
        }
    }
    // 用户数据查询
    else if (lowerMessage.includes('用户') || lowerMessage.includes('活跃') || lowerMessage.includes('注册')) {
        if (lowerMessage.includes('活跃用户') || lowerMessage.includes('MAU')) {
            const latestMAU = userData.monthlyActiveUsers[2025][12];
            const growthRate = ((userData.monthlyActiveUsers[2025][12] - userData.monthlyActiveUsers[2025][1]) / userData.monthlyActiveUsers[2025][1] * 100).toFixed(1);
            
            response = `用户活跃数据分析：
- 最新月活用户数：${latestMAU} 人
- 年度增长率：${growthRate}%
- 7天留存率：${userData.userRetention.day7}%
- 30天留存率：${userData.userRetention.day30}%`;
            
            // 生成月活用户数据图表
            const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
            const mauValues = Object.values(userData.monthlyActiveUsers[2025]);
            generateChart('line', months, mauValues, '2025年月活用户数');
        } else if (lowerMessage.includes('留存')) {
            response = `用户留存数据分析：
- 次日留存率：${userData.userRetention.day1}%
- 7日留存率：${userData.userRetention.day7}%
- 30日留存率：${userData.userRetention.day30}%`;
            
            // 生成留存率图表
            const retentionLabels = ['次日留存', '7日留存', '30日留存'];
            const retentionValues = [userData.userRetention.day1, userData.userRetention.day7, userData.userRetention.day30];
            generateChart('doughnut', retentionLabels, retentionValues, '用户留存率');
        } else {
            response = '我可以为您提供月活用户、留存率等用户数据分析。';
        }
    }
    // 趋势分析
    else if (lowerMessage.includes('趋势') || lowerMessage.includes('增长') || lowerMessage.includes('预测')) {
        response = '根据历史数据，我们的销售额和用户数都呈现持续增长趋势。2025年销售额同比增长了30%，月活用户增长了64%。预计未来几个月将继续保持增长态势。';
        
        // 生成2024 vs 2025年销售对比图表
        const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
        const sales2024 = Object.values(salesData[2024]);
        const sales2025 = Object.values(salesData[2025]);
        
        // 销毁现有图表
        if (dataChart) {
            dataChart.destroy();
        }
        
        const ctx = document.getElementById('dataChart').getContext('2d');
        dataChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: months,
                datasets: [{
                    label: '2024年销售额',
                    data: sales2024,
                    borderColor: 'rgba(102, 126, 234, 1)',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    tension: 0.1
                }, {
                    label: '2025年销售额',
                    data: sales2025,
                    borderColor: 'rgba(118, 75, 162, 1)',
                    backgroundColor: 'rgba(118, 75, 162, 0.1)',
                    tension: 0.1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: '2024 vs 2025年销售额对比',
                        font: {
                            size: 16
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return value.toLocaleString('zh-CN');
                            }
                        }
                    }
                }
            }
        });
    }
    // 帮助
    else if (lowerMessage.includes('帮助') || lowerMessage.includes('功能') || lowerMessage.includes('怎么用')) {
        response = `我是ChatBI智能助手，支持以下功能：
1. 销售数据分析（如：2025年销售额是多少？）
2. 用户数据统计（如：月活用户数是多少？）
3. 留存率分析（如：用户留存率如何？）
4. 趋势分析（如：销售趋势如何？）
5. 对比分析（如：今年比去年增长多少？）

您可以用自然语言提问，我会尽力为您解答并生成相应的数据图表。`;
    }
    // 默认回答
    else {
        response = '抱歉，我不太理解您的问题。您可以尝试询问销售数据、用户分析或趋势预测等问题，也可以输入"帮助"了解更多功能。';
    }
    
    addMessage(response, 'bot');
}

// 计算年度总销售额
function calculateTotalSales(year) {
    const yearData = salesData[year];
    return Object.values(yearData).reduce((sum, value) => sum + value, 0);
}

// 计算月均销售额
function calculateAverageMonthlySales(year) {
    const total = calculateTotalSales(year);
    return total / 12;
}

// 计算同比增长率
function calculateGrowthRate(previousYear, currentYear) {
    const previous = calculateTotalSales(previousYear);
    const current = calculateTotalSales(currentYear);
    return ((current - previous) / previous) * 100;
}

// 格式化数字
function formatNumber(num) {
    return num.toLocaleString('zh-CN');
}

// 启动应用
document.addEventListener('DOMContentLoaded', initApp);