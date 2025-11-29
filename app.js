// 2023년 전국 재활용 폐기물 데이터 (천톤/년)
// 출처: 주요 생활폐기물 재활용 현황
const nationalData2023 = {
    total: 4850,          // 전체 (천톤/년)
    foodWaste: 479,       // 음식물류 폐기물
    paper: 2374,          // 폐지류
    metal: 305,           // 고철 및 금속캔류
    plastic: 865,         // 폐합성수지류
    glass: 36,            // 유리병, 폐유리
    wood: 14              // 폐목재 및 폐가구류
};

// 대한민국 인구 (약 5100만명)
const population = 51000000;

// 1인당 연간 평균 배출량 계산 (kg/년)
const perCapitaYearly = {
    total: (nationalData2023.total * 1000000) / population,
    foodWaste: (nationalData2023.foodWaste * 1000000) / population,
    paper: (nationalData2023.paper * 1000000) / population,
    metal: (nationalData2023.metal * 1000000) / population,
    plastic: (nationalData2023.plastic * 1000000) / population,
    glass: (nationalData2023.glass * 1000000) / population,
    wood: (nationalData2023.wood * 1000000) / population
};

// 1인당 월간 평균 배출량 (kg/월)
const perCapitaMonthly = {
    total: perCapitaYearly.total / 12,
    foodWaste: perCapitaYearly.foodWaste / 12,
    paper: perCapitaYearly.paper / 12,
    metal: perCapitaYearly.metal / 12,
    plastic: perCapitaYearly.plastic / 12,
    glass: perCapitaYearly.glass / 12,
    wood: perCapitaYearly.wood / 12
};

// DOM 요소
const calculateBtn = document.getElementById('calculate-btn');
const resultSection = document.getElementById('result-section');
const myTotalEl = document.getElementById('my-total');
const avgTotalEl = document.getElementById('avg-total');
const comparisonMessage = document.getElementById('comparison-message');
const chartEl = document.getElementById('chart');
const tipsEl = document.getElementById('tips');

// 입력 필드
const inputs = {
    foodWaste: document.getElementById('food-waste'),
    paper: document.getElementById('paper'),
    metal: document.getElementById('metal'),
    plastic: document.getElementById('plastic'),
    glass: document.getElementById('glass'),
    wood: document.getElementById('wood')
};

// 항목 이름 매핑
const categoryNames = {
    foodWaste: '음식물류 폐기물',
    paper: '폐지류',
    metal: '고철 및 금속캔류',
    plastic: '폐합성수지류 (플라스틱)',
    glass: '유리병/폐유리',
    wood: '폐목재 및 폐가구류'
};

// 계산 버튼 클릭 이벤트
calculateBtn.addEventListener('click', calculate);

function calculate() {
    // 사용자 입력값 가져오기
    const userValues = {
        foodWaste: parseFloat(inputs.foodWaste.value) || 0,
        paper: parseFloat(inputs.paper.value) || 0,
        metal: parseFloat(inputs.metal.value) || 0,
        plastic: parseFloat(inputs.plastic.value) || 0,
        glass: parseFloat(inputs.glass.value) || 0,
        wood: parseFloat(inputs.wood.value) || 0
    };

    // 총합 계산
    const userTotal = Object.values(userValues).reduce((a, b) => a + b, 0);
    const avgTotal = perCapitaMonthly.total;

    // 결과 표시
    myTotalEl.textContent = userTotal.toFixed(1);
    avgTotalEl.textContent = avgTotal.toFixed(1);

    // 비교 메시지 설정
    const ratio = userTotal / avgTotal;
    let messageClass = '';
    let messageText = '';

    if (ratio <= 0.7) {
        messageClass = 'good';
        messageText = `훌륭합니다! 전국 평균보다 ${((1 - ratio) * 100).toFixed(0)}% 적게 배출하고 있습니다. 🌱`;
    } else if (ratio <= 1.1) {
        messageClass = 'warning';
        messageText = `전국 평균과 비슷한 수준입니다. 조금 더 노력해보세요! 💪`;
    } else {
        messageClass = 'bad';
        messageText = `전국 평균보다 ${((ratio - 1) * 100).toFixed(0)}% 많이 배출하고 있습니다. 줄여보세요! ⚠️`;
    }

    comparisonMessage.className = 'comparison-message ' + messageClass;
    comparisonMessage.textContent = messageText;

    // 차트 그리기
    drawChart(userValues);

    // 팁 표시
    showTips(userValues);

    // 결과 섹션 표시
    resultSection.style.display = 'block';
    resultSection.scrollIntoView({ behavior: 'smooth' });
}

function drawChart(userValues) {
    chartEl.innerHTML = '';

    // 최대값 계산 (차트 스케일용)
    let maxValue = 0;
    for (const key of Object.keys(userValues)) {
        maxValue = Math.max(maxValue, userValues[key], perCapitaMonthly[key]);
    }

    // 각 항목별 바 차트 생성
    for (const key of Object.keys(categoryNames)) {
        const userVal = userValues[key];
        const avgVal = perCapitaMonthly[key];

        const item = document.createElement('div');
        item.className = 'chart-item';

        const myPercent = maxValue > 0 ? (userVal / maxValue) * 100 : 0;
        const avgPercent = maxValue > 0 ? (avgVal / maxValue) * 100 : 0;

        item.innerHTML = `
            <div class="chart-item-label">
                <span class="chart-item-name">${categoryNames[key]}</span>
                <span class="chart-item-values">나: ${userVal.toFixed(1)}kg / 평균: ${avgVal.toFixed(1)}kg</span>
            </div>
            <div class="bar-container">
                <div class="bar avg-bar" style="width: ${avgPercent}%"></div>
                <div class="bar my-bar" style="width: ${myPercent}%"></div>
            </div>
        `;

        chartEl.appendChild(item);
    }

    // 범례 추가
    const legend = document.createElement('div');
    legend.className = 'bar-legend';
    legend.innerHTML = `
        <div class="legend-item">
            <div class="legend-color my"></div>
            <span>나의 배출량</span>
        </div>
        <div class="legend-item">
            <div class="legend-color avg"></div>
            <span>전국 평균</span>
        </div>
    `;
    chartEl.appendChild(legend);
}

function showTips(userValues) {
    const tips = [];

    // 항목별 맞춤 팁
    if (userValues.foodWaste > perCapitaMonthly.foodWaste * 1.2) {
        tips.push('음식물 쓰레기를 줄이려면 식사량을 계획하고 남은 음식을 재활용해보세요.');
    }

    if (userValues.plastic > perCapitaMonthly.plastic * 1.2) {
        tips.push('플라스틱 사용을 줄이려면 텀블러, 장바구니를 사용하고 리필 제품을 선택해보세요.');
    }

    if (userValues.paper > perCapitaMonthly.paper * 1.2) {
        tips.push('종이 사용을 줄이려면 전자 문서를 활용하고 양면 인쇄를 해보세요.');
    }

    if (userValues.metal > perCapitaMonthly.metal * 1.2) {
        tips.push('금속캔은 잘 세척하여 분리배출하면 재활용률이 높아집니다.');
    }

    if (userValues.glass > perCapitaMonthly.glass * 1.2) {
        tips.push('유리병은 세척 후 분리배출하고, 가능하면 리턴 가능한 빈병을 사용해보세요.');
    }

    // 일반 팁 추가
    if (tips.length === 0) {
        tips.push('분리수거를 철저히 하면 재활용률을 높일 수 있습니다.');
        tips.push('일회용품 사용을 줄이고 다회용 제품을 사용해보세요.');
        tips.push('필요한 만큼만 구매하여 불필요한 폐기물을 줄여보세요.');
    }

    // 팁 HTML 생성
    tipsEl.innerHTML = `
        <h4>💡 폐기물 줄이기 팁</h4>
        <ul>
            ${tips.map(tip => `<li>${tip}</li>`).join('')}
        </ul>
    `;
}

// 페이지 로드 시 평균값 콘솔 출력 (디버깅용)
console.log('1인당 월간 평균 배출량 (kg/월):', perCapitaMonthly);
