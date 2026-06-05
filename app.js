// Prices Configuration
const PRICES = {
    // Bed Frames
    frames: {
        convertible: {
            low: 250,
            mid: 480,
            luxury: 800
        },
        floor: {
            low: 199,
            mid: 350,
            luxury: 1420
        }
    },
    // Future Adult Frame upgrades for the Floor Bed route
    futureAdultFrame: {
        low: 180,
        mid: 320,
        luxury: 600
    },
    // Convertible Kits (Toddler kit + Full conversion rails)
    kits: {
        guardrail: 120,
        fullConversion: 240
    },
    // Mattresses
    mattress: {
        toddler: {
            budget: 80,
            mid: 150,
            luxury: 300
        },
        twin: {
            budget: 120,
            mid: 695,
            luxury: 699
        }
    },
    // Accessories
    protector: 35
};

document.addEventListener('DOMContentLoaded', () => {
    initCalculator();
});

function initCalculator() {
    const inputs = [
        ...document.querySelectorAll('input[name="calcPath"]'),
        ...document.querySelectorAll('input[name="calcMattress"]'),
        document.getElementById('frameQuality'),
        document.getElementById('mattressQuality'),
        document.getElementById('chkProtector')
    ];

    inputs.forEach(input => {
        input.addEventListener('change', calculateCosts);
    });

    // Initial calculation
    calculateCosts();
}

function calculateCosts() {
    // 1. Get Selections
    const path = document.querySelector('input[name="calcPath"]:checked').value;
    const mattressSetup = document.querySelector('input[name="calcMattress"]:checked').value;
    const qualityTier = document.getElementById('frameQuality').value;
    const mattressQuality = document.getElementById('mattressQuality').value;
    const addProtector = document.getElementById('chkProtector').checked;

    let upfront = 0;
    let future = 0;
    let explanation = '';

    // 2. Calculations
    if (path === 'convertible') {
        // Frame Cost
        upfront += PRICES.frames.convertible[qualityTier];
        
        // Mattress
        if (mattressSetup === 'toddler_first') {
            upfront += PRICES.mattress.toddler[mattressQuality];
            // Must upgrade mattress + conversion kits in future
            future += PRICES.kits.guardrail + PRICES.kits.fullConversion;
            future += PRICES.mattress.twin[mattressQuality];
        } else {
            // Twin directly (lasts through both floor bed and standard adult bed phases)
            upfront += PRICES.mattress.twin[mattressQuality];
            future += PRICES.kits.guardrail + PRICES.kits.fullConversion;
        }
    } else {
        // Floor Bed Pathway
        upfront += PRICES.frames.floor[qualityTier];

        // Mattress
        if (mattressSetup === 'toddler_first') {
            upfront += PRICES.mattress.toddler[mattressQuality];
            // Must buy adult frame + twin mattress later
            future += PRICES.futureAdultFrame[qualityTier];
            future += PRICES.mattress.twin[mattressQuality];
        } else {
            // Twin directly (lasts through both phases)
            upfront += PRICES.mattress.twin[mattressQuality];
            // Only buy adult frame later
            future += PRICES.futureAdultFrame[qualityTier];
        }
    }

    // Add Protector if checked
    if (addProtector) {
        upfront += PRICES.protector;
    }

    const total = upfront + future;

    // 3. Render Values with Count-up style or direct updates
    animateValue('upfrontCost', upfront);
    animateValue('futureCost', future);
    animateValue('totalProjectedCost', total);

}

// Simple Helper to animate cost value changes smoothly
function animateValue(id, targetValue) {
    const el = document.getElementById(id);
    const startValue = parseFloat(el.textContent.replace('$', '').replace(',', '')) || 0;
    
    if (startValue === targetValue) {
        el.textContent = `$${targetValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        return;
    }

    let start = null;
    const duration = 400; // ms

    function step(timestamp) {
        if (!start) start = timestamp;
        const progress = Math.min((timestamp - start) / duration, 1);
        const currentVal = startValue + (targetValue - startValue) * progress;
        el.textContent = `$${currentVal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    }
    
    window.requestAnimationFrame(step);
}
